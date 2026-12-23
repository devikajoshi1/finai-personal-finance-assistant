import { AlertCircle, Check, Sparkles, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { formatCurrency } from '../utils/format';
import { GOAL_EMOJIS, monthFromNow, monthlyNeeded, monthsLeft } from '../utils/goals';
import './TransactionForm.css';
import './GoalForm.css';

function toForm(goal) {
    return {
        emoji: goal?.emoji ?? GOAL_EMOJIS[0],
        name: goal?.name ?? '',
        target: goal?.target ? String(goal.target) : '',
        deadline: goal?.deadline ?? monthFromNow(12),
        saved: goal?.saved ? String(goal.saved) : '',
    };
}

// The live plan under the form. Code does the maths here, no AI call per keystroke.
function planText(need, months, usualSaving) {
    const reach = months === 1 ? 'next month' : `in ${months} months`;
    if (usualSaving <= 0) {
        return `You'd reach it ${reach}. Add more income and expenses so FinAI can check if this fits your budget.`;
    }
    const share = Math.round((need / usualSaving) * 100);
    const verdict = share <= 50 ? 'Doable!' : share <= 100 ? 'Possible, but tight.' : 'Too high — try a later date.';
    return `That's ${share}% of what you usually save. ${verdict} You'd reach it ${reach}.`;
}

// initialData with an id = edit. Without an id = new goal (maybe from a template).
function GoalForm({ initialData, usualSaving, onSubmit, onDelete, onCancel }) {
    const isEdit = Boolean(initialData?.id);
    const [form, setForm] = useState(() => toForm(initialData));
    const [error, setError] = useState('');
    const [saving, setSaving] = useState(false);

    const target = Number(form.target) || 0;
    const saved = Number(form.saved) || 0;
    const months = monthsLeft(form.deadline || monthFromNow(1));
    const need = monthlyNeeded({ target, saved, deadline: form.deadline || monthFromNow(1) });
    const showPlan = target > 0 && saved < target && months > 0;

    function handleChange(e) {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
    }

    async function handleSubmit(e) {
        e.preventDefault();
        const name = form.name.trim();
        if (!name) {
            setError('Please say what you are saving for.');
            return;
        }
        if (target <= 0) {
            setError('Please enter a target amount greater than 0.');
            return;
        }
        if (saved < 0) {
            setError('Already saved cannot be negative.');
            return;
        }
        if (!form.deadline || months === 0) {
            setError('Please pick a target date after this month.');
            return;
        }
        setError('');
        setSaving(true);
        try {
            await onSubmit({ emoji: form.emoji, name, target, saved, deadline: form.deadline });
        } catch {
            setError('Could not save. Please try again.');
            setSaving(false);
        }
    }

    return (
        <form className="tx-form" onSubmit={handleSubmit}>
            <div className="field">
                <label htmlFor="goal-name">What are you saving for?</label>
                <div className="input">
                    <select
                        className="goal-emoji-select"
                        name="emoji"
                        aria-label="Goal icon"
                        value={form.emoji}
                        onChange={handleChange}
                    >
                        {GOAL_EMOJIS.map((e) => (
                            <option key={e} value={e}>{e}</option>
                        ))}
                    </select>
                    <input
                        id="goal-name"
                        name="name"
                        placeholder="e.g. Japan trip"
                        value={form.name}
                        onChange={handleChange}
                    />
                </div>
            </div>

            <div className="form-grid">
                <div className="field">
                    <label htmlFor="goal-target">Target amount</label>
                    <div className="input">
                        <span className="input-prefix">₹</span>
                        <input
                            id="goal-target" name="target" type="number" min="1"
                            inputMode="numeric" placeholder="1,50,000"
                            value={form.target} onChange={handleChange}
                        />
                    </div>
                </div>
                <div className="field">
                    <label htmlFor="goal-deadline">Target date</label>
                    <div className="input">
                        <input
                            id="goal-deadline" name="deadline" type="month"
                            min={monthFromNow(1)}
                            value={form.deadline} onChange={handleChange}
                        />
                    </div>
                </div>
            </div>

            <div className="field">
                <label htmlFor="goal-saved">
                    Already saved <span className="optional">(optional)</span>
                </label>
                <div className="input">
                    <span className="input-prefix">₹</span>
                    <input
                        id="goal-saved" name="saved" type="number" min="0"
                        inputMode="numeric" placeholder="0"
                        value={form.saved} onChange={handleChange}
                    />
                </div>
            </div>

            {showPlan && (
                <div className="goal-plan" aria-live="polite">
                    <span className="goal-plan-icon"><Sparkles size={18} /></span>
                    <div>
                        <strong>Save {formatCurrency(need)} per month</strong>
                        <p className="muted">{planText(need, months, usualSaving)}</p>
                    </div>
                </div>
            )}

            {error && (
                <div className="alert-error" role="alert">
                    <AlertCircle size={18} />
                    {error}
                </div>
            )}

            <div className="form-actions">
                {isEdit && (
                    <button type="button" className="btn btn-secondary goal-delete" onClick={onDelete}>
                        <Trash2 size={18} />Delete
                    </button>
                )}
                <button type="button" className="btn btn-secondary" onClick={onCancel}>
                    Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                    <Check size={18} />
                    {saving ? 'Saving...' : isEdit ? 'Save changes' : 'Create goal'}
                </button>
            </div>
        </form>
    );
}

export default GoalForm;
