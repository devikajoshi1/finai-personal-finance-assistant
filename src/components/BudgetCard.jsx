import { Pencil, Trash2 } from 'lucide-react';
import CategoryIcon from './CategoryIcon';
import { formatCurrency } from '../utils/format';
import './BudgetCard.css';

const STATE_TEXT = {
    ok: '',
    warning: ' · Almost at limit',
    over: ' · Over budget',
};

const STATE_COLOR = {
    ok: 'muted',
    warning: 'c-warning',
    over: 'c-expense',
};

function BudgetCard({ budget, onEdit, onDelete }) {
    const { category, limit, spent, percent, left, state } = budget;
    const boxClass = state === 'ok' ? 'ic-box' : `ic-box ${state}`;
    const barClass = state === 'ok' ? 'progress' : `progress ${state}`;

    return (
        <div className="card budget-card">
            <div className="budget-top">
                <span className={boxClass}>
                    <CategoryIcon category={category} />
                </span>
                <div className="budget-name">
                    <strong>{category}</strong>
                    <span className="muted">{formatCurrency(limit)} limit</span>
                </div>
                <button
                    type="button"
                    className="icon-btn"
                    aria-label={`Edit ${category} budget`}
                    onClick={() => onEdit(budget)}
                >
                    <Pencil size={16} />
                </button>
                <button
                    type="button"
                    className="icon-btn"
                    aria-label={`Delete ${category} budget`}
                    onClick={() => onDelete(budget)}
                >
                    <Trash2 size={16} />
                </button>
            </div>

            <div className="budget-spent">
                <span>{formatCurrency(spent)}</span>
                <span className="muted">spent</span>
            </div>

            <div className={barClass}>
                <span style={{ width: `${Math.min(percent, 100)}%` }} />
            </div>

            <div className="budget-foot">
                <span className={STATE_COLOR[state]}>
                    {percent}%{STATE_TEXT[state]}
                </span>
                <span className={left < 0 ? 'c-expense' : 'muted'}>
                    {left < 0
                        ? `${formatCurrency(-left)} over`
                        : `${formatCurrency(left)} left`}
                </span>
            </div>
        </div>
    );
}

export default BudgetCard;
