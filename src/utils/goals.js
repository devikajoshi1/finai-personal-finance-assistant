import { todayString } from './format';

// Whole months from this month to the goal's month. "2026-11" → "2027-03" = 4.
export function monthsLeft(deadline, today = todayString()) {
    const [y1, m1] = today.slice(0, 7).split('-').map(Number);
    const [y2, m2] = deadline.split('-').map(Number);
    return Math.max(0, (y2 - y1) * 12 + (m2 - m1));
}

// Rupees to put aside each month, rounded up to the next ₹50.
export function monthlyNeeded(goal) {
    const remaining = Math.max(0, goal.target - goal.saved);
    if (remaining === 0) return 0;
    const months = Math.max(1, monthsLeft(goal.deadline));
    return Math.ceil(remaining / months / 50) * 50;
}

// What the user saved on average (income − expenses) over the last 3 full months.
export function averageMonthlySaving(transactions) {
    const now = new Date();
    const months = [1, 2, 3].map((n) => {
        const d = new Date(now.getFullYear(), now.getMonth() - n, 1);
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    });
    let net = 0;
    for (const t of transactions) {
        if (!months.includes(t.date.slice(0, 7))) continue;
        net += t.type === 'income' ? t.amount : -t.amount;
    }
    return Math.round(net / months.length);
}

// done → reached the target. behind → needs more per month than the user usually saves.
export function goalStatus(goal, usualSaving) {
    if (goal.saved >= goal.target) return 'done';
    const need = monthlyNeeded(goal);
    if (monthsLeft(goal.deadline) === 0) return 'behind';
    return need > Math.max(usualSaving, 0) ? 'behind' : 'on-track';
}

export function goalReport(goal, usualSaving) {
    const percent = goal.target > 0
        ? Math.min(100, Math.round((goal.saved / goal.target) * 100))
        : 0;
    return {
        ...goal,
        percent,
        months: monthsLeft(goal.deadline),
        need: monthlyNeeded(goal),
        status: goalStatus(goal, usualSaving),
    };
}

// "Mar 2027" → shown as "By March 2027"
export function deadlineText(deadline) {
    const [year, month] = deadline.split('-').map(Number);
    return new Date(year, month - 1, 1).toLocaleDateString('en-IN', {
        month: 'long',
        year: 'numeric',
    });
}

export const GOAL_TEMPLATES = [
    { emoji: '🛟', name: 'Emergency fund', hint: 'Most popular first goal', months: 12 },
    { emoji: '✈️', name: 'Vacation', hint: 'Trips & holidays', months: 6 },
    { emoji: '📱', name: 'Gadget', hint: 'Phone, laptop, camera', months: 4 },
];

export const GOAL_EMOJIS = ['🎯', '🛟', '✈️', '🏖️', '📱', '💻', '🚗', '🏠', '🎓', '💍', '🎁'];

// "YYYY-MM" for n months after this month.
export function monthFromNow(n) {
    const now = new Date();
    const d = new Date(now.getFullYear(), now.getMonth() + n, 1);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}
