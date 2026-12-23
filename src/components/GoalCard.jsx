import { Pencil, Plus, Sparkles } from 'lucide-react';
import { deadlineText } from '../utils/goals';
import { formatCurrency, formatMonth } from '../utils/format';
import GoalRing from './GoalRing';
import './GoalCard.css';

const STATUS = {
    'on-track': { text: 'On track', badge: 'badge b-income', color: 'var(--primary)' },
    behind: { text: 'Behind', badge: 'badge b-warning', color: 'var(--warning)' },
    done: { text: 'Reached', badge: 'badge b-income', color: 'var(--income)' },
};

function timeText(goal) {
    if (goal.status === 'done') return 'Goal reached';
    if (goal.months === 0) return 'Due this month';
    return goal.months === 1 ? '1 month left' : `${goal.months} months left`;
}

function GoalCard({ goal, onAddMoney, onEdit }) {
    const status = STATUS[goal.status];

    return (
        <div className="card goal-card">
            <div className="goal-top">
                <span className="goal-emoji" aria-hidden="true">{goal.emoji}</span>
                <div className="goal-name">
                    <strong>{goal.name}</strong>
                    <span className="muted">
                        By {formatMonth(goal.deadline)} · {timeText(goal)}
                    </span>
                </div>
                <span className={status.badge}>{status.text}</span>
            </div>

            <GoalRing percent={goal.percent} color={status.color} />

            <div className="goal-amounts">
                <span><strong>{formatCurrency(goal.saved)}</strong> <span className="muted">saved</span></span>
                <span className="muted">of {formatCurrency(goal.target)}</span>
            </div>

            <div className="goal-ai">
                <Sparkles size={16} />
                <p>
                    {goal.status === 'done' ? (
                        <strong>You did it! 🎉</strong>
                    ) : (
                        <>
                            Save <strong>{formatCurrency(goal.need)}/month</strong> to reach this by {deadlineText(goal.deadline)}.
                        </>
                    )}
                    {goal.tip && <span className="goal-tip"> {goal.tip}</span>}
                </p>
            </div>

            <div className="goal-actions">
                <button
                    type="button"
                    className="btn btn-secondary goal-add"
                    disabled={goal.status === 'done'}
                    onClick={() => onAddMoney(goal)}
                >
                    <Plus size={16} />Add money
                </button>
                <button
                    type="button"
                    className="icon-btn"
                    aria-label={`Edit ${goal.name}`}
                    onClick={() => onEdit(goal)}
                >
                    <Pencil size={18} />
                </button>
            </div>
        </div>
    );
}

export default GoalCard;
