import { AlertCircle, Plus } from 'lucide-react';
import { useState } from 'react';
import { formatCurrency } from '../utils/format';
import './TransactionForm.css';

function AddMoneyForm({ goal, onSubmit, onCancel }) {
    const [amount, setAmount] = useState('');
    const [error, setError] = useState('');
    const [saving, setSaving] = useState(false);

    const left = Math.max(0, goal.target - goal.saved);

    async function handleSubmit(e) {
        e.preventDefault();
        const value = Number(amount);
        if (!value || value <= 0) {
            setError('Please enter an amount greater than 0.');
            return;
        }
        setError('');
        setSaving(true);
        try {
            await onSubmit(value);
        } catch {
            setError('Could not save. Please try again.');
            setSaving(false);
        }
    }

    return (
        <form className="tx-form" onSubmit={handleSubmit}>
            <div className="field">
                <label htmlFor="add-amount">Amount</label>
                <div className="input">
                    <span className="input-prefix">₹</span>
                    <input
                        id="add-amount" type="number" min="1" inputMode="numeric"
                        placeholder="e.g. 5000" autoFocus
                        value={amount} onChange={(e) => setAmount(e.target.value)}
                    />
                </div>
                <span className="muted">{formatCurrency(left)} to go</span>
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
                    <Plus size={18} />
                    {saving ? 'Saving...' : 'Add money'}
                </button>
            </div>
        </form>
    );
}

export default AddMoneyForm;
