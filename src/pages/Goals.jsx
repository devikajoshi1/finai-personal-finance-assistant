import { Plus, Target } from 'lucide-react';
import { useState } from 'react';
import AddMoneyForm from '../components/AddMoneyForm';
import ConfirmDelete from '../components/ConfirmDelete';
import EmptyState from '../components/EmptyState';
import GoalCard from '../components/GoalCard';
import GoalForm from '../components/GoalForm';
import Modal from '../components/Modal';
import { useAuth } from '../hooks/useAuth';
import { useGoals } from '../hooks/useGoals';
import { usePreferences } from '../hooks/usePreferences';
import { useTransactions } from '../hooks/useTransactions';
import { generateGoalTip } from '../services/aiService';
import { addGoal, addMoneyToGoal, deleteGoal, updateGoal } from '../services/goals';
import { formatCurrency } from '../utils/format';
import {
    GOAL_TEMPLATES,
    averageMonthlySaving,
    goalReport,
    monthFromNow,
    monthlyNeeded,
    monthsLeft,
} from '../utils/goals';
import './Goals.css';

function Goals() {
    // form = null (closed) | {} (new) | a template | a goal with an id (edit)
    const [form, setForm] = useState(null);
    const [adding, setAdding] = useState(null);
    const [deleting, setDeleting] = useState(null);

    const { user } = useAuth();
    const { goals, loading, error } = useGoals();
    const { transactions } = useTransactions();
    const { preferences } = usePreferences();

    const usualSaving = averageMonthlySaving(transactions);
    const rows = goals.map((g) => goalReport(g, usualSaving));

    const totalSaved = rows.reduce((sum, g) => sum + g.saved, 0);
    const totalTarget = rows.reduce((sum, g) => sum + g.target, 0);
    const totalNeed = rows.reduce((sum, g) => sum + g.need, 0);

    // Save first, then ask AI for a tip in the background.
    // If the AI fails, the card still shows the monthly amount from code.
    async function refreshTip(id, data) {
        try {
            const tip = await generateGoalTip({
                name: data.name,
                target: data.target,
                saved: data.saved,
                monthsLeft: monthsLeft(data.deadline),
                need: monthlyNeeded(data),
                usualSaving,
                monthlyIncome: preferences.monthlyIncome || null,
            });
            if (tip) await updateGoal(user.uid, id, { tip });
        } catch {
            // Keep the goal without a tip.
        }
    }

    async function handleSave(data) {
        if (form?.id) {
            await updateGoal(user.uid, form.id, data);
            refreshTip(form.id, data);
        } else {
            const ref = await addGoal(user.uid, data);
            refreshTip(ref.id, data);
        }
        setForm(null);
    }

    async function handleAddMoney(amount) {
        await addMoneyToGoal(user.uid, adding.id, amount);
        setAdding(null);
    }

    async function handleDelete() {
        await deleteGoal(user.uid, deleting.id);
        setDeleting(null);
    }

    function startFromTemplate(t) {
        setForm({ emoji: t.emoji, name: t.name, deadline: monthFromNow(t.months) });
    }

    return (
        <div className="goals">
            {error && <div className="alert-error" role="alert">{error}</div>}

            {loading && (
                <div className="goal-grid">
                    {[1, 2, 3].map((n) => <div key={n} className="sk goal-sk" />)}
                </div>
            )}

            {!loading && goals.length === 0 && (
                <>
                    <EmptyState
                        icon={Target}
                        title="Create your first savings goal"
                        text="A trip, a new phone, or an emergency fund. Tell FinAI what you're saving for and it will plan how much to put aside each month."
                    >
                        <button className="btn btn-primary" onClick={() => setForm({})}>
                            <Plus size={18} />New goal
                        </button>
                    </EmptyState>
                    <div className="goal-grid">
                        {GOAL_TEMPLATES.map((t) => (
                            <div key={t.name} className="card goal-template">
                                <span className="goal-template-emoji" aria-hidden="true">{t.emoji}</span>
                                <div className="goal-template-text">
                                    <strong>{t.name}</strong>
                                    <span className="muted">{t.hint}</span>
                                </div>
                                <button className="btn btn-secondary" onClick={() => startFromTemplate(t)}>
                                    Use
                                </button>
                            </div>
                        ))}
                    </div>
                </>
            )}

            {!loading && goals.length > 0 && (
                <>
                    <div className="card goal-summary">
                        <div>
                            <span className="muted">Total saved</span>
                            <strong>{formatCurrency(totalSaved)}</strong>
                        </div>
                        <div>
                            <span className="muted">Total target</span>
                            <strong>{formatCurrency(totalTarget)}</strong>
                        </div>
                        <div>
                            <span className="muted">Monthly saving needed</span>
                            <strong className="goal-need">{formatCurrency(totalNeed)}</strong>
                        </div>
                        <button className="btn btn-primary goal-new" onClick={() => setForm({})}>
                            <Plus size={18} />New goal
                        </button>
                    </div>

                    <div className="goal-grid">
                        {rows.map((g) => (
                            <GoalCard
                                key={g.id}
                                goal={g}
                                onAddMoney={setAdding}
                                onEdit={setForm}
                            />
                        ))}
                    </div>
                </>
            )}

            {form && (
                <Modal
                    title={form.id ? 'Edit savings goal' : 'New savings goal'}
                    onClose={() => setForm(null)}
                >
                    <GoalForm
                        initialData={form}
                        usualSaving={usualSaving}
                        onSubmit={handleSave}
                        onDelete={() => {
                            setDeleting(form);
                            setForm(null);
                        }}
                        onCancel={() => setForm(null)}
                    />
                </Modal>
            )}

            {adding && (
                <Modal
                    title={`Add money to ${adding.name}`}
                    subtitle={`${formatCurrency(adding.saved)} of ${formatCurrency(adding.target)} saved`}
                    onClose={() => setAdding(null)}
                >
                    <AddMoneyForm
                        goal={adding}
                        onSubmit={handleAddMoney}
                        onCancel={() => setAdding(null)}
                    />
                </Modal>
            )}

            {deleting && (
                <ConfirmDelete
                    title={`Delete ${deleting.name}?`}
                    message="This removes the goal and its saved amount. Your transactions stay."
                    onConfirm={handleDelete}
                    onCancel={() => setDeleting(null)}
                />
            )}
        </div>
    );
}

export default Goals;
