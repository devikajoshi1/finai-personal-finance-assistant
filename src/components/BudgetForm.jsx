import { AlertCircle, Check } from 'lucide-react';
import { useState } from 'react';
import { EXPENSE_CATEGORIES } from '../utils/categories';
import { formatCurrency } from '../utils/format';
import './TransactionForm.css';

// `taken` = categories that already have a budget.
function BudgetForm({ initialData, taken, average, onSubmit, onCancel }) {
    const choices = initialData
        ? [initialData.category]
        : EXPENSE_CATEGORIES.filter((c) => !taken.includes(c));

    const [category, setCategory] = useState(initialData?.category ?? choices[0]);
    const [limit, setLimit] = useState(initialData ? String(initialData.limit) : '');
    const [error, setError] = useState('');
    const [saving, setSaving] = useState(false);

    const avg = average(category);

    async function handleSubmit(e) {
        e.preventDefault();
        const amount = Number(limit);
        if (!amount || amount <= 0) {
            setError('Please enter a limit greater than 0.');
            return;
        }
        setError('');
        setSaving(true);
        try {
            await onSubmit({ category, limit: amount });
        } catch {
            setError('Could not save. Please try again.');
            setSaving(false);
        }
    }

    if (choices.length === 0) {
        return (
            <p className="muted">Every category already has a budget. Edit one from its card.</p>
        );
    }

    return (
        <form className="tx-form" onSubmit={handleSubmit}>
            <div className="field">
                <label htmlFor="budget-category">Category</label>
                <div className="input">
                    <select
                        id="budget-category"
                        value={category}
                        disabled={Boolean(initialData)}
                        onChange={(e) => setCategory(e.target.value)}
                    >
                        {choices.map((c) => (
                            <option key={c} value={c}>{c}</option>
                        ))}
                    </select>
                </div>
            </div>

            <div className="field">
                <label htmlFor="budget-limit">Monthly limit</label>
                <div className="input">
                    <span className="input-prefix">₹</span>
                    <input
                        id="budget-limit"
                        type="number"
                        min="1"
                        inputMode="numeric"
                        placeholder="e.g. 5000"
                        value={limit}
                        onChange={(e) => setLimit(e.target.value)}
                    />
                </div>
                {avg > 0 && (
                    <span className="muted">
                        You usually spend about {formatCurrency(avg)} a month on {category}.
                    </span>
                )}
            </div>

            {error && (
                <div className="alert-error" role="alert">
                    <AlertCircle size={18} />
                    {error}
                </div>
            )}

            <div className="form-actions">
                <button type="button" className="btn btn-secondary" onClick={onCancel}>
                    Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                    <Check size={18} />
                    {saving ? 'Saving...' : 'Save budget'}
                </button>
            </div>
        </form>
    );
}

export default BudgetForm;
