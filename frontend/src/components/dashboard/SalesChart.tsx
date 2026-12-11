
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

interface SalesItem {
  month: string;
  orders: number;
  revenue: number;
}

interface SalesChartProps {
  data: SalesItem[];
}

export default function SalesChart({ data }: SalesChartProps) {
  return (
    <div className="chart-card">
      <div className="chart-heading">
        <div>
          <h3>Sales Analytics</h3>
          <p>Monthly orders and revenue for the last 6 months</p>
        </div>
      </div>

      <div className="chart-container">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="month" />
            <YAxis yAxisId="left" />
            <YAxis yAxisId="right" orientation="right" />
            <Tooltip />
            <Legend />
            <Bar
              yAxisId="left"
              dataKey="orders"
              name="Orders"
              fill="#6366f1"
              radius={[5, 5, 0, 0]}
            />
            <Bar
              yAxisId="right"
              dataKey="revenue"
              name="Revenue (₹)"
              fill="#10b981"
              radius={[5, 5, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
