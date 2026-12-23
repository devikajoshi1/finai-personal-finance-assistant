const PERIOD_MONTHS = { month: 1, '3months': 3, year: 12 };

function monthKey(date) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${date.getFullYear()}-${month}`;
}

export function filterByPeriod(transactions, period) {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth() - (PERIOD_MONTHS[period] - 1), 1);
  const startKey = monthKey(start);
  return transactions.filter((t) => t.date.slice(0, 7) >= startKey);
}

export function getTotals(transactions) {
  let income = 0;
  let expenses = 0;
  for (const t of transactions) {
    if (t.type === 'income') income += t.amount;
    else expenses += t.amount;
  }
  const balance = income - expenses;
  const savingsRate = income > 0 ? (balance / income) * 100 : 0;
  return { income, expenses, balance, savingsRate };
}

export function getMonthlySeries(transactions, count = 6) {
  const now = new Date();
  const months = [];
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push({
      key: monthKey(d),
      label: d.toLocaleDateString('en-US', { month: 'short' }),
      income: 0,
      expense: 0,
    });
  }
  for (const t of transactions) {
    const month = months.find((m) => m.key === t.date.slice(0, 7));
    if (!month) continue;
    if (t.type === 'income') month.income += t.amount;
    else month.expense += t.amount;
  }
  return months;
}

export function getCategoryBreakdown(transactions) {
  const totals = {};
  for (const t of transactions) {
    if (t.type !== 'expense') continue;
    totals[t.category] = (totals[t.category] ?? 0) + t.amount;
  }
  const spent = Object.values(totals).reduce((sum, amount) => sum + amount, 0);
  return Object.entries(totals)
    .map(([category, amount]) => ({
      category,
      amount,
      percent: spent > 0 ? Math.round((amount / spent) * 100) : 0,
    }))
    .sort((a, b) => b.amount - a.amount);
}

function previousMonth(month){
  const [year, m]= month.split('-').map(Number);
  return monthKey(new Date(year, m -2 , 1));
}

export function getMonthReport(transactions, month) {
  const prev = previousMonth(month);
  const thisTx = transactions.filter((t) => t.date.startsWith(month));
  const lastTx = transactions.filter((t) => t.date.startsWith(prev));

  const totals = getTotals(thisTx);
  const lastTotals = getTotals(lastTx);
  
  const lastByCat = getCategoryBreakdown(lastTx);
  const categories = getCategoryBreakdown(thisTx).map((c) => {
    const before = lastByCat.find((l) => l.category === c.category);
    const change = before
      ? Math.round(((c.amount - before.amount) / before.amount) * 100)
      : null;
    return { ...c, lastAmount: before ? before.amount : 0, change };
  });

  return {
    month,
    previous: prev,
    count: thisTx.length,
    totals,
    lastTotals,
    categories,
  };
}