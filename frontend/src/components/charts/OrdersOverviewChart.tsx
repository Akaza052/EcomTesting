import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ChartCard } from "@/components/charts/ChartCard";
import type { OrdersOverviewPoint } from "@/types/dashboard.types";
import { formatNumber } from "@/utils/formatters";

interface OrdersOverviewChartProps {
  data: OrdersOverviewPoint[];
  periodLabel: string;
  isLoading?: boolean;
}

export function OrdersOverviewChart({
  data,
  periodLabel,
  isLoading = false,
}: OrdersOverviewChartProps) {
  return (
    <ChartCard
      title="Orders Overview"
      description={`Completed vs cancelled order volume (${periodLabel})`}
      isLoading={isLoading}
      isEmpty={!isLoading && data.length === 0}
    >
      <ResponsiveContainer
        width="100%"
        height="100%"
        initialDimension={{ width: 520, height: 260 }}
      >
        <BarChart
          data={data}
          margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
        >
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 12, fill: "#64748b" }}
            axisLine={{ stroke: "#cbd5e1" }}
            tickLine={false}
          />
          <YAxis
            tickFormatter={formatNumber}
            tick={{ fontSize: 12, fill: "#64748b" }}
            axisLine={false}
            tickLine={false}
            width={48}
          />
          <Tooltip
            formatter={(value, name) => [
              `${formatNumber(Number(value ?? 0))} orders`,
              String(name),
            ]}
            contentStyle={{
              borderRadius: "10px",
              borderColor: "#e2e8f0",
              fontSize: "12px",
            }}
          />
          <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }} />
          <Bar
            dataKey="completed"
            name="Completed"
            fill="#0f172a"
            radius={[6, 6, 0, 0]}
            maxBarSize={30}
          />
          <Bar
            dataKey="cancelled"
            name="Cancelled"
            fill="#ef4444"
            radius={[6, 6, 0, 0]}
            maxBarSize={30}
          />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

