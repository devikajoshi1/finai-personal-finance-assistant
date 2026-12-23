import { ChartPie, Plus, TriangleAlert } from 'lucide-react';
import { useState } from 'react';
import BudgetCard from '../components/BudgetCard';
import BudgetForm from '../components/BudgetForm';
import BudgetSuggestions from '../components/BudgetSuggestions';
import ConfirmDelete from '../components/ConfirmDelete';
import EmptyState from '../components/EmptyState';
import Modal from '../components/Modal';
import MonthSelect from '../components/MonthSelect';
import { useAuth } from '../hooks/useAuth';
import { useBudgets } from '../hooks/useBudgets';
import { usePreferences } from '../hooks/usePreferences';
import { useTransactions } from '../hooks/useTransactions';
import { deleteBudget, saveBudget, saveManyBudgets } from '../services/budgets';
import { averageSpend, getBudgetReport, suggestBudgets } from '../utils/budgets';
import { formatCurrency, todayString } from '../utils/format';
import './Budgets.css';

const TOTAL_BADGE = {
    ok: { text: 'On track', className: 'badge b-income' },
    warning: { text: 'Close to limit', className: 'badge b-warning' },
    over: { text: 'Over budget', className: 'badge b-expense' },
};

// "Food is at 92%" and "Shopping is over budget by ₹750"
function alertParts(rows) {
    const over = rows
        .filter((r) => r.state === 'over')
        .map((r) => `${r.category} is over budget by ${formatCurrency(-r.left)}`);
    const near = rows
        .filter((r) => r.state === 'warning')
        .map((r) => `${r.category} is at ${r.percent}%`);
    return [...over, ...near];
}

function Budgets() {
    const thisMonth = todayString().slice(0, 7);
    const [month, setMonth] = useState(thisMonth);
    const [formOpen, setFormOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const [deleting, setDeleting] = useState(null);

    const { user } = useAuth();
    const { transactions, loading: txLoading } = useTransactions();
    const { budgets, loading: budgetLoading, error } = useBudgets();
    const { preferences } = usePreferences();
    const loading = txLoading || budgetLoading;

    const months = [...new Set([
        thisMonth,
        ...transactions.map((t) => t.date.slice(0, 7)),
    ])].sort().reverse();

    const report = getBudgetReport(budgets, transactions, month);
    const suggestions = suggestBudgets(transactions, thisMonth, budgets);
    const warnings = alertParts(report.rows);
    const badge = TOTAL_BADGE[report.state];

    function openNew() {
        setEditing(null);
        setFormOpen(true);
    }

    function openEdit(budget) {
        setEditing(budget);
        setFormOpen(true);
    }

    function closeForm() {
        setFormOpen(false);
        setEditing(null);
    }

    async function handleSave({ category, limit }) {
        await saveBudget(user.uid, category, limit);
        closeForm();
    }

    async function handleDelete() {
        await deleteBudget(user.uid, deleting.category);
        setDeleting(null);
    }

    return (
        <div className="budgets">
            <div className="budget-toolbar">
                <MonthSelect value={month} months={months} onChange={setMonth} />
                {budgets.length > 0 && (
                    <span className="muted">
                        {report.daysLeft === 1
                            ? '1 day left in this month'
                            : `${report.daysLeft} days left in this month`}
                    </span>
                )}
                <button className="btn btn-primary budget-toolbar-add" onClick={openNew}>
                    <Plus size={18} />Add budget
                </button>
            </div>

            {error && <div className="alert-error" role="alert">{error}</div>}

            {loading && (
                <div className="budget-grid">
                    {[1, 2, 3].map((n) => (
                        <div key={n} className="sk budget-sk" />
                    ))}
                </div>
            )}

            {!loading && budgets.length === 0 && (
                <>
                    <EmptyState
                        icon={ChartPie}
                        title="No budgets yet"
                        text="Set a monthly limit for a category and FinAI will warn you before you overspend."
                    >
                        <button className="btn btn-primary" onClick={openNew}>
                            <Plus size={18} />Create your first budget
                        </button>
                    </EmptyState>
                    {suggestions.length > 0 && (
                        <BudgetSuggestions
                            suggestions={suggestions}
                            onAdd={(s) => saveBudget(user.uid, s.category, s.limit)}
                            onAddAll={() => saveManyBudgets(user.uid, suggestions)}
                        />
                    )}
                </>
            )}

            {!loading && budgets.length > 0 && (
                <>
                    <div className="card budget-total">
                        <div className="budget-total-main">
                            <div className="budget-total-head">
                                <h2>Total budget</h2>
                                <span>
                                    <strong>{formatCurrency(report.spent)}</strong>
                                    <span className="muted"> of {formatCurrency(report.limit)} used</span>
                                </span>
                            </div>
                            <div className={`progress progress-lg ${report.state === 'ok' ? '' : report.state}`}>
                                <span style={{ width: `${Math.min(report.percent, 100)}%` }} />
                            </div>
                            <p className="muted budget-total-note">
                                {report.percent}% used
                                {report.left >= 0
                                    ? ` · ${formatCurrency(report.left)} left`
                                    : ` · ${formatCurrency(-report.left)} over`}
                                {report.perDay > 0 &&
                                    ` · about ${formatCurrency(report.perDay)}/day for the next ${report.daysLeft} days`}
                            </p>
                        </div>
                        <span className={`${badge.className} budget-badge`}>{badge.text}</span>
                    </div>

                    {preferences.budgetWarnings && warnings.length > 0 && (
                        <div className="alert-warning" role="status">
                            <TriangleAlert size={18} />
                            <p>
                                <strong>{warnings.join(', ')}.</strong>
                                {report.perDay > 0 &&
                                    ` Tip: keep total spending under ${formatCurrency(report.perDay)}/day to stay inside your budget.`}
                            </p>
                        </div>
                    )}

                    <div className="budget-grid">
                        {report.rows.map((b) => (
                            <BudgetCard
                                key={b.category}
                                budget={b}
                                onEdit={openEdit}
                                onDelete={setDeleting}
                            />
                        ))}
                        <button type="button" className="budget-add" onClick={openNew}>
                            <span className="ic-box"><Plus size={18} /></span>
                            <strong>Add a category budget</strong>
                            <span className="muted">Health, Bills, Entertainment…</span>
                        </button>
                    </div>

                    {suggestions.length > 0 && (
                        <BudgetSuggestions
                            suggestions={suggestions}
                            onAdd={(s) => saveBudget(user.uid, s.category, s.limit)}
                            onAddAll={() => saveManyBudgets(user.uid, suggestions)}
                        />
                    )}
                </>
            )}

            {formOpen && (
                <Modal
                    title={editing ? `Edit ${editing.category} budget` : 'Add budget'}
                    subtitle="This limit repeats every month."
                    onClose={closeForm}
                >
                    <BudgetForm
                        initialData={editing}
                        taken={budgets.map((b) => b.category)}
                        average={(category) => averageSpend(transactions, thisMonth, category)}
                        onSubmit={handleSave}
                        onCancel={closeForm}
                    />
                </Modal>
            )}

            {deleting && (
                <ConfirmDelete
                    title={`Delete ${deleting.category} budget?`}
                    message="Your transactions stay. Only the limit is removed."
                    onConfirm={handleDelete}
                    onCancel={() => setDeleting(null)}
                />
            )}
        </div>
    );
}

export default Budgets;
