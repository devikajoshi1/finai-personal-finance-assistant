
export const EXPENSE_CATEGORIES = [
    'Food', 'Transport', 'Rent', 'Shopping',
    'Bills', 'Entertainment', 'Health', 'Other',
];

export const INCOME_CATEGORIES = ['Salary', 'Freelance', 'Other income'];

export const PAYMENT_METHODS = [
    'UPI', 'Bank Transfer', 'Credit Card', 'Debit Card', 'Cash', 'Auto-debit',
];

const BADGE_CLASS = {
  Food: 'b-warning',
  Transport: 'b-primary',
  Rent: 'b-expense',
  Shopping: 'b-ai',
  Bills: 'b-neutral',
  Entertainment: 'b-ai',
  Health: 'b-income',
  Other: 'b-neutral',
};

export function getBadgeClass(category, type) {
  if (type === 'income') return 'b-income';
  return BADGE_CLASS[category] ?? 'b-neutral';
}