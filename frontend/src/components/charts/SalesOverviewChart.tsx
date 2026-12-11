import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ChartCard } from "@/components/charts/ChartCard";
import { Badge } from "@/components/ui/Badge";
import type { SalesOverviewPoint } from "@/types/dashboard.types";
import { formatCompactCurrency, formatCurrency } from "@/utils/formatters";

interface SalesOverviewChartProps {
  data: SalesOverviewPoint[];
  periodLabel: string;
  isLoading?: boolean;
}

export function SalesOverviewChart({
  data,
  periodLabel,
  isLoading = false,
}: SalesOverviewChartProps) {
  return (
    <ChartCard
      title="Sales Overview"
      description={`Gross vs net sales against target (${periodLabel})`}
      headerRight={<Badge variant="info">Gross · Net · Target</Badge>}
      isLoading={isLoading}
      isEmpty={!isLoading && data.length === 0}
    >
      <ResponsiveContainer
        width="100%"
        height="100%"
        initialDimension={{ width: 520, height: 260 }}
      >
        <ComposedChart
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
          <Bar
            dataKey="grossSales"
            name="Gross Sales"
            fill="#93c5fd"
            radius={[6, 6, 0, 0]}
            maxBarSize={32}
          />
          <Bar
            dataKey="netSales"
            name="Net Sales"
            fill="#2563eb"
            radius={[6, 6, 0, 0]}
            maxBarSize={32}
          />
          <Line
            type="monotone"
            dataKey="target"
            name="Target"
            stroke="#0f172a"
            strokeWidth={2}
            strokeDasharray="4 4"
            dot={{ r: 3, fill: "#0f172a" }}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

