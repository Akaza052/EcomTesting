import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ChartCard } from "@/components/charts/ChartCard";
import { Badge } from "@/components/ui/Badge";
import type { RevenueTrendPoint } from "@/types/dashboard.types";
import { formatCompactCurrency, formatCurrency } from "@/utils/formatters";

interface RevenueTrendChartProps {
  data: RevenueTrendPoint[];
  periodLabel: string;
  isLoading?: boolean;
}

export function RevenueTrendChart({
  data,
  periodLabel,
  isLoading = false,
}: RevenueTrendChartProps) {
  return (
    <ChartCard
      title="Revenue Trends"
      description={`Current vs prior period trajectory (${periodLabel})`}
      headerRight={<Badge variant="success">Period Comparison</Badge>}
      isLoading={isLoading}
      isEmpty={!isLoading && data.length === 0}
    >
      <ResponsiveContainer
        width="100%"
        height="100%"
        initialDimension={{ width: 520, height: 260 }}
      >
        <AreaChart
          data={data}
          margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
        >
          <defs>
            <linearGradient id="currentRevenueGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#2563eb" stopOpacity={0.28} />
              <stop offset="95%" stopColor="#2563eb" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 12, fill: "#64748b" }}
            axisLine={{ stroke: "#cbd5e1" }}
            tickLine={false}
          />
          <YAxis
            tickFormatter={formatCompactCurrency}
            tick={{ fontSize: 12, fill: "#64748b" }}
            axisLine={false}
            tickLine={false}
            width={62}
          />
          <Tooltip
            formatter={(value, name) => [
              formatCurrency(Number(value ?? 0)),
              String(name),
            ]}
            contentStyle={{
              borderRadius: "10px",
              borderColor: "#e2e8f0",
              fontSize: "12px",
            }}
          />
          <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }} />
          <Area
            type="monotone"
            dataKey="revenue"
            name="Current Revenue"
            stroke="#2563eb"
            strokeWidth={2.5}
            fill="url(#currentRevenueGradient)"
          />
          <Area
            type="monotone"
            dataKey="previousPeriodRevenue"
            name="Previous Period"
            stroke="#64748b"
            strokeWidth={2}
            strokeDasharray="4 4"
            fill="transparent"
          />
        </AreaChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

