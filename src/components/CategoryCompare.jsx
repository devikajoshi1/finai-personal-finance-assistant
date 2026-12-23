import { formatCurrency } from '../utils/format';
import './CategoryCompare.css';

const COLORS = [
    'var(--chart-1)', 'var(--chart-2)', 'var(--chart-3)',
    'var(--chart-4)', 'var(--chart-5)', 'var(--chart-6)',
];

function ChangeTag({ change }) {
    if (change === null) {
        return <span className="cmp-change muted">new</span>;
    }
    if (change === 0) {
        return <span className="cmp-change muted">same</span>;
    }
    const up = change > 0;
    return (
        <span className={`cmp-change ${up ? 'c-expense' : 'c-income'}`}>
            {up ? '↑' : '↓'} {Math.abs(change)}%
        </span>
    );
}

function CategoryCompare({ categories }) {
    const max = Math.max(...categories.map((c) => c.amount), 1);

    return (
        <ul className="cmp-list">
            {categories.map((c, i) => (
                <li key={c.category} className="cmp-row">
                    <span>{c.category}</span>
                    <span className="cmp-track">
                        <span
                            className="cmp-fill"
                            style={{
                                width: `${(c.amount / max) * 100}%`,
                                background: COLORS[i % COLORS.length],
                            }}
                        />
                    </span>
                    <span className="right">{formatCurrency(c.amount)}</span>
                    <ChangeTag change={c.change} />
                </li>
            ))}
        </ul>
    );
}

export default CategoryCompare;