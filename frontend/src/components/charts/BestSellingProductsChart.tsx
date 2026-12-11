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
import type { BestSellingProductItem } from "@/types/dashboard.types";
import { formatCurrency, formatNumber } from "@/utils/formatters";

interface BestSellingProductsChartProps {
  data: BestSellingProductItem[];
  periodLabel: string;
  isLoading?: boolean;
}

export function BestSellingProductsChart({
  data,
  periodLabel,
  isLoading = false,
}: BestSellingProductsChartProps) {
  return (
    <ChartCard
      title="Best-Selling Products"
      description={`Top SKUs ranked by units sold (${periodLabel})`}
      isLoading={isLoading}
      isEmpty={!isLoading && data.length === 0}
      heightClassName="h-80"
    >
      <ResponsiveContainer
        width="100%"
        height="100%"
        initialDimension={{ width: 520, height: 280 }}
      >
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 4, right: 18, left: 10, bottom: 4 }}
        >
          <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
          <XAxis
            type="number"
            tickFormatter={formatNumber}
            tick={{ fontSize: 12, fill: "#64748b" }}
            axisLine={{ stroke: "#cbd5e1" }}
            tickLine={false}
          />
          <YAxis
            type="category"
            dataKey="name"
            width={150}
            tick={{ fontSize: 12, fill: "#0f172a" }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            formatter={(value, _name, item) => {
              const payload = item?.payload as BestSellingProductItem | undefined;
              const revenueText = payload
                ? ` · ${formatCurrency(payload.revenue)}`
                : "";
              return [`${formatNumber(Number(value ?? 0))} units${revenueText}`, "Sold"];
            }}
            contentStyle={{
              borderRadius: "10px",
              borderColor: "#e2e8f0",
              fontSize: "12px",
            }}
          />
          <Bar
            dataKey="unitsSold"
            name="Units Sold"
            fill="#1d4ed8"
            radius={[0, 6, 6, 0]}
            maxBarSize={24}
          />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

