"use client";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import Card from "@/components/ui/Card";
import type { ChartDataPoint } from "@/types";
import { format } from "date-fns";

interface ClicksChartProps {
  data: ChartDataPoint[];
  title?: string;
}

export default function ClicksChart({
  data,
  title = "Clicks Over Time",
}: ClicksChartProps) {
  const chartData = data.map((d) => ({
    ...d,
    label: format(new Date(d.date), "MMM dd"),
  }));

  return (
    <Card>
      <h3 className="text-sm font-medium text-zinc-300 mb-4">{title}</h3>
      {chartData.length === 0 ? (
        <div className="h-64 flex items-center justify-center text-zinc-500 text-sm">
          No click data available for this period
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={280}>
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="totalGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#6366f1" stopOpacity={0.3} />
                <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="uniqueGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#22c55e" stopOpacity={0.3} />
                <stop offset="100%" stopColor="#22c55e" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
            <XAxis
              dataKey="label"
              stroke="#71717a"
              fontSize={12}
              tickLine={false}
            />
            <YAxis
              stroke="#71717a"
              fontSize={12}
              tickLine={false}
              allowDecimals={false}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "#18181b",
                border: "1px solid #27272a",
                borderRadius: "8px",
                fontSize: "12px",
              }}
              labelStyle={{ color: "#fafafa" }}
            />
            <Area
              type="monotone"
              dataKey="totalClicks"
              name="Total Clicks"
              stroke="#6366f1"
              fill="url(#totalGradient)"
              strokeWidth={2}
            />
            <Area
              type="monotone"
              dataKey="uniqueClicks"
              name="Unique Clicks"
              stroke="#22c55e"
              fill="url(#uniqueGradient)"
              strokeWidth={2}
            />
          </AreaChart>
        </ResponsiveContainer>
      )}
    </Card>
  );
}
