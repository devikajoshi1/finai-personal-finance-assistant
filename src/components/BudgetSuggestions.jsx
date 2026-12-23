import { Plus, Sparkles } from 'lucide-react';
import { useState } from 'react';
import CategoryIcon from './CategoryIcon';
import { formatCurrency } from '../utils/format';
import './BudgetSuggestions.css';

function BudgetSuggestions({ suggestions, onAdd, onAddAll }) {
    const [busy, setBusy] = useState(false);

    async function run(action) {
        setBusy(true);
        try {
            await action();
        } finally {
            setBusy(false);
        }
    }

    return (
        <div className="card sugg-card">
            <div className="sugg-head">
                <span className="ic-box sugg-icon">
                    <Sparkles size={18} />
                </span>
                <div>
                    <h2 className="sugg-title">Suggested budgets</h2>
                    <p className="muted">Based on what you spent in the last 3 months</p>
                </div>
            </div>

            <ul className="sugg-list">
                {suggestions.map((s) => (
                    <li key={s.category} className="sugg">
                        <CategoryIcon category={s.category} className="muted" />
                        <div className="sugg-name">
                            <strong>{s.category}</strong>
                            <span className="muted">
                                You spend about {formatCurrency(s.average)}/month
                            </span>
                        </div>
                        <span className="sugg-limit">{formatCurrency(s.limit)}</span>
                        <button
                            type="button"
                            className="btn btn-secondary"
                            disabled={busy}
                            onClick={() => run(() => onAdd(s))}
                        >
                            <Plus size={16} />Add
                        </button>
                    </li>
                ))}
            </ul>

            {suggestions.length > 1 && (
                <button
                    type="button"
                    className="btn btn-ai sugg-all"
                    disabled={busy}
                    onClick={() => run(onAddAll)}
                >
                    <Sparkles size={16} />
                    Add all {suggestions.length} suggestions
                </button>
            )}
        </div>
    );
}

export default BudgetSuggestions;
