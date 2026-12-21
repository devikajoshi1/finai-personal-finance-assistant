import './TransactionTable.css';
import './ReviewTable.css';

import { formatCurrency, formatDate } from '../utils/format';
import {
    EXPENSE_CATEGORIES,
    getBadgeClass,
    INCOME_CATEGORIES,
} from '../utils/categories';
import { TriangleAlert } from 'lucide-react';

function amountClass(row) {
    return row.type === 'income' ? 'c-income' : 'c-expense';
}

function categoriesFor(type) {
    return type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
}

function ReviewTable({ rows, onToggle, onToggleAll, onCategory, children }) {
    const allSelected = rows.every((r) => r.selected);

    return (
        <div className="table-card">
            <table className="table review-table">
                <thead>
                    <tr>
                        <th className="col-check">
                            <input
                                type="checkbox"
                                aria-label="Select all"
                                checked={allSelected}
                                onChange={onToggleAll}
                            />
                        </th>
                        <th>Merchant</th>
                        <th>Date</th>
                        <th>Category</th>
                        <th>AI confidence</th>
                        <th className="right">Amount</th>
                    </tr>
                </thead>
                <tbody>
                    {rows.map((row) => (
                        <tr key={row.id} className={row.duplicate ? 'dup' : ''}>
                            <td className="col-check">
                                <input
                                    type="checkbox"
                                    aria-label={`Select ${row.title}`}
                                    checked={row.selected}
                                    onChange={() => onToggle(row.id)}
                                />
                            </td>
                            <td className="tx-title">
                                {row.title}
                                {row.duplicate && (
                                    <span className="dup-note">
                                        <TriangleAlert size={14} />
                                        {row.duplicate}
                                    </span>
                                )}
                            </td>
                            <td className="muted">
                                {formatDate(row.date)}
                            </td>

                            <td>               
                                 <select
                                className={`badge cat-select ${getBadgeClass(
                                    row.category,
                                    row.type
                                )}`}
                                aria-label={`Category for ${row.title}`}
                                value={row.category}
                                onChange={(e) =>
                                    onCategory(row.id, e.target.value)
                                }
                            >
                                {categoriesFor(row.type).map((c) => (
                                    <option key={c} value={c}>
                                        {c}
                                    </option>
                                ))}
                            </select>
                            </td>
                            <td>
                                <span className="conf">
                                    <span className={`conf-bar conf-${row.confidence}`} />
                                    {row.confidence}
                                </span>
                            </td>
                            <td className={`right ${amountClass(row)}`}>
                                {row.type === 'income' ? '+ ' : '− '}
                                {formatCurrency(row.amount)}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
            {children}
        </div>
    );
}

export default ReviewTable;