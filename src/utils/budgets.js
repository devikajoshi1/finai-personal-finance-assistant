import { todayString } from './format';

// A category is "almost at limit" from this percent.
export const WARN_AT = 80;

function shiftMonth(month, by) {
    const [year, m] = month.split('-').map(Number);
    const d = new Date(year, m - 1 + by, 1);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export function budgetState(percent) {
    if (percent > 100) return 'over';
    if (percent >= WARN_AT) return 'warning';
    return 'ok';
}

// Days left in the month, counting today.
export function daysLeftInMonth(month) {
    const today = todayString();
    const thisMonth = today.slice(0, 7);
    const [year, m] = month.split('-').map(Number);
    const daysInMonth = new Date(year, m, 0).getDate();

    if (month < thisMonth) return 0;
    if (month > thisMonth) return daysInMonth;
    return daysInMonth - Number(today.slice(8)) + 1;
}

function spendByCategory(transactions, month) {
    const totals = {};
    for (const t of transactions) {
        if (t.type !== 'expense' || !t.date.startsWith(month)) continue;
        totals[t.category] = (totals[t.category] ?? 0) + t.amount;
    }
    return totals;
}

export function getBudgetReport(budgets, transactions, month) {
    const spentBy = spendByCategory(transactions, month);

    const rows = budgets
        .map((b) => {
            const spent = spentBy[b.category] ?? 0;
            const percent = b.limit > 0 ? Math.round((spent / b.limit) * 100) : 0;
            return {
                ...b,
                spent,
                percent,
                left: b.limit - spent,
                state: budgetState(percent),
            };
        })
        .sort((a, b) => b.percent - a.percent);

    const limit = rows.reduce((sum, r) => sum + r.limit, 0);
    const spent = rows.reduce((sum, r) => sum + r.spent, 0);
    const percent = limit > 0 ? Math.round((spent / limit) * 100) : 0;
    const daysLeft = daysLeftInMonth(month);
    const left = limit - spent;

    return {
        rows,
        limit,
        spent,
        percent,
        left,
        daysLeft,
        perDay: daysLeft > 0 && left > 0 ? Math.floor(left / daysLeft) : 0,
        state: budgetState(percent),
    };
}

// Suggest limits from the average of the 3 months before `month`.
export function suggestBudgets(transactions, month, budgets, count = 3) {
    const months = [1, 2, 3].map((n) => shiftMonth(month, -n));
    const totals = {};
    for (const m of months) {
        const spent = spendByCategory(transactions, m);
        for (const [category, amount] of Object.entries(spent)) {
            totals[category] = (totals[category] ?? 0) + amount;
        }
    }

    const taken = new Set(budgets.map((b) => b.category));

    return Object.entries(totals)
        .filter(([category]) => !taken.has(category))
        .map(([category, total]) => {
            const average = Math.round(total / months.length);
            // Round up to the next ₹500 so there is a little room.
            const limit = Math.max(500, Math.ceil(average / 500) * 500);
            return { category, average, limit };
        })
        .sort((a, b) => b.average - a.average)
        .slice(0, count);
}

// Average monthly spend on one category over the 3 months before `month`.
export function averageSpend(transactions, month, category) {
    const months = [1, 2, 3].map((n) => shiftMonth(month, -n));
    const total = transactions
        .filter((t) => t.type === 'expense' && t.category === category)
        .filter((t) => months.includes(t.date.slice(0, 7)))
        .reduce((sum, t) => sum + t.amount, 0);
    return Math.round(total / months.length);
}
