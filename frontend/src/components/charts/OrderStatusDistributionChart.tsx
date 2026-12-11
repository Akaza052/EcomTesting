import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { ChartCard } from "@/components/charts/ChartCard";
import type { OrderStatusDistributionItem } from "@/types/dashboard.types";
import { formatNumber } from "@/utils/formatters";

interface OrderStatusDistributionChartProps {
  data: OrderStatusDistributionItem[];
  periodLabel: string;
  isLoading?: boolean;
}

export function OrderStatusDistributionChart({
  data,
  periodLabel,
  isLoading = false,
}: OrderStatusDistributionChartProps) {
  const totalOrders = data.reduce((sum, item) => sum + item.count, 0);

  return (
    <ChartCard
      title="Order Status Distribution"
      description={`Fulfillment breakdown across statuses (${periodLabel})`}
      isLoading={isLoading}
      isEmpty={!isLoading && data.length === 0}
      heightClassName="h-80"
    >
      <div className="flex h-full flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="relative h-56 w-full sm:h-64 sm:w-3/5">
          <ResponsiveContainer
            width="100%"
            height="100%"
            initialDimension={{ width: 280, height: 240 }}
          >
            <PieChart>
              <Pie
                data={data}
                dataKey="count"
                nameKey="status"
                cx="50%"
                cy="50%"
                innerRadius={56}
                outerRadius={84}
                paddingAngle={3}
              >
                {data.map((entry) => (
                  <Cell key={entry.status} fill={entry.color} strokeWidth={0} />
                ))}
              </Pie>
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
            </PieChart>
          </ResponsiveContainer>

          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-[11px] font-medium text-slate-500 uppercase">
              Total
            </span>
            <span className="text-xl font-semibold text-slate-900">
              {formatNumber(totalOrders)}
            </span>
          </div>
        </div>

        <ul className="space-y-2.5 sm:w-2/5">
          {data.map((item) => {
            const share =
              totalOrders > 0 ? Math.round((item.count / totalOrders) * 100) : 0;
            return (
              <li
                key={item.status}
                className="flex items-center justify-between gap-2 text-xs"
              >
                <div className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: item.color }}
                    aria-hidden="true"
                  />
                  <span className="font-medium text-slate-700">
                    {item.status}
                  </span>
                </div>
                <span className="font-semibold text-slate-900">
                  {formatNumber(item.count)}{" "}
                  <span className="font-normal text-slate-400">({share}%)</span>
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </ChartCard>
  );
}

