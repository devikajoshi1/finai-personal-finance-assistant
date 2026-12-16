import { Pencil, Trash2 } from 'lucide-react';
import { getBadgeClass } from '../utils/categories';
import { formatCurrency, formatDate } from '../utils/format';
import "./TransactionTable.css";

function TransactionTable({ transactions, onEdit, onDelete, children }) {


  return (
    <div className="table-card">
      <table className="table">
        <thead>
          <tr>
            <th>Transaction</th>
            <th>Category</th>
            <th>Date</th>
            <th>Payment</th>
            <th className="right">Amount</th>
            <th aria-label="Actions" />
          </tr>
        </thead>
        <tbody>
          {transactions.map((t) => {
            const isIncome = t.type === 'income';
            return (
              <tr key={t.id}>
                <td>
                  <div className="tx-name">
                    <span className="tx-avatar">{t.title[0].toUpperCase()}</span>
                    <div>
                      <div className="tx-title">{t.title}</div>
                      {t.note && <div className="tx-note">{t.note}</div>}
                    </div>
                  </div>
                </td>
                <td>
                  <span className={`badge ${getBadgeClass(t.category, t.type)}`}>{t.category}</span>
                </td>
                <td className="muted">{formatDate(t.date)}</td>
                <td className="muted">{t.payment}</td>
                <td className={`right amount ${isIncome ? 'c-income' : 'c-expense'}`}>
                  {isIncome ? '+ ' : '− '}{formatCurrency(t.amount)}
                </td>
                <td>
                    <div className="tx-actions">
                        <button 
                            className="icon-btn" 
                            type='button' 
                            aria-label={`Edit ${t.title}`}
                            onClick={()=>onEdit(t)}
                        >
                            <Pencil size={18} />
                        </button>
                        <button 
                            className="icon-btn"
                            type='button'
                            aria-label={`Delete ${t.title}`}
                            onClick={()=> onDelete(t)}
                        >
                            <Trash2 size={18} />
                        </button>
                    </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {children}
    </div>
  );
}

export default TransactionTable;