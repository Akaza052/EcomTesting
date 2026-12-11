import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ChartCard } from "@/components/charts/ChartCard";
import { Badge } from "@/components/ui/Badge";
import type { MonthlySalesPoint } from "@/types/dashboard.types";
import {
  formatCompactCurrency,
  formatCurrency,
  formatNumber,
} from "@/utils/formatters";

interface MonthlySalesChartProps {
  data: MonthlySalesPoint[];
  isLoading?: boolean;
}

export function MonthlySalesChart({
  data,
  isLoading = false,
}: MonthlySalesChartProps) {
  return (
    <ChartCard
      title="Monthly Sales"
      description="12-month sales performance across all commerce channels"
      headerRight={<Badge variant="neutral">FY 2026</Badge>}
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
            dataKey="month"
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
            formatter={(value, _name, item) => {
              const orders = (item?.payload as MonthlySalesPoint | undefined)?.orders ?? 0;
              return [
                `${formatCurrency(Number(value ?? 0))} (${formatNumber(orders)} orders)`,
                "Monthly Sales",
              ];
            }}
            contentStyle={{
              borderRadius: "10px",
              borderColor: "#e2e8f0",
              fontSize: "12px",
            }}
          />
          <Bar
            dataKey="sales"
            name="Monthly Sales"
            fill="#2563eb"
            radius={[6, 6, 0, 0]}
            maxBarSize={32}
          />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

