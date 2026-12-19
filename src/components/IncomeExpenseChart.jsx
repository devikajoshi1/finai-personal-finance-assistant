import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatCurrency } from '../utils/format';

function shortRupees(value) {
  if (value >= 100000) return `₹${value / 100000}L`;
  if (value >= 1000) return `₹${value / 1000}k`;
  return `₹${value}`;
}

function IncomeExpenseChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data} barGap={6}>
        <CartesianGrid
          vertical={false}
          stroke="var(--border)"
        />
        <XAxis
          dataKey="label"
          tickLine={false}
          axisLine={false}
        />
        <YAxis
          tickFormatter={shortRupees}
          tickLine={false}
          axisLine={false}
          width={50}
        />
        <Tooltip formatter={(v) => formatCurrency(v)} />
        <Bar
          dataKey="income"
          name="Income"
          fill="var(--chart-1)"
          radius={[6, 6, 0, 0]}
          maxBarSize={22}
        />
        <Bar
          dataKey="expense"
          name="Expense"
          fill="var(--chart-2)"
          radius={[6, 6, 0, 0]}
          maxBarSize={22}
        />
      </BarChart>
    </ResponsiveContainer>
  );
}

export default IncomeExpenseChart;