import {
  Pie,
  PieChart,
  ResponsiveContainer,
} from 'recharts';
import { formatCurrency } from "../utils/format";
import "./CategoryDonut.css";

const COLORS = [
  'var(--chart-1)',
  'var(--chart-2)',
  'var(--chart-3)',
  'var(--chart-4)',
  'var(--chart-5)',
  'var(--chart-6)',
  'var(--chart-7)',
  'var(--chart-8)',
];

function CategoryDonut({ data }){

    const slices = data.map((d,i)=>({
        ...d, fill : COLORS[i % COLORS.length],
    }));

    const spent = data.reduce(
        (sum , d) => sum + d.amount,
        0
    );

    return(
        <div className="donut">
            <div className="donut-chart">
                <ResponsiveContainer width="100%" height={180}>
                    <PieChart>
                        <Pie
                            data={slices}
                            dataKey="amount"
                            nameKey="category"
                            innerRadius={58}
                            outerRadius={85}
                            stroke="none"
                        />
                    </PieChart>
                </ResponsiveContainer>
                <div className="donut-center">
                    <span>Spent</span>
                    <strong>{formatCurrency(spent)}</strong>
                </div>
            </div>

            
      <ul className="donut-legend">
        {slices.map((s) => (
          <li key={s.category}>
            <span
              className="dot"
              style={{ background: s.fill }}
            />
            <span className="legend-name">
              {s.category}
            </span>
            <span className="legend-pct">
              {s.percent}%
            </span>
            <span className="legend-amt">
              {formatCurrency(s.amount)}
            </span>
          </li>
        ))}
      </ul>

        </div>
    );
}

export default CategoryDonut;