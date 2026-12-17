import { useState } from 'react';
import { AlertCircle, Check } from 'lucide-react';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES, PAYMENT_METHODS } from '../utils/categories';
import { todayString } from '../utils/format';
import "./TransactionForm.css";
import QuickAdd from './QuickAdd';

function emptyForm() {
  return {
    type: 'expense',
    title: '',
    amount: '',
    category: EXPENSE_CATEGORIES[0],
    date: todayString(),
    payment: PAYMENT_METHODS[0],
    note: '',
  };
}

function toForm(tx){
    return{
        type: tx.type,
        title: tx.title,
        amount:String(tx.amount),
        category: tx.category,
        date: tx.date,
        payment: tx.payment,
        note: tx.note ?? '',
    };
}

function TransactionForm({ initialData, onSubmit, onCancel }) {
    const [form, setForm] = useState(() => (initialData ? toForm(initialData) : emptyForm()));

  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);  

  const [aiPicked, setAiPicked] = useState(false);

  const categories = form.type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if(name === 'category') setAiPicked(false);
  }

  function handleTypeChange(type) {
    const list = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
    setForm((prev) => ({ ...prev, type, category: list[0] }));
    setAiPicked(false);
  }

  function handleAiFill(data){
    setForm((prev)=>({
      ...prev,
      type: data.type,
      title: data.title,
      amount: String(data.amount),
      category: data.category,
      date: data.date,
      payment: data.payment,
      note: data.note,
    }));
    
    setAiPicked(true);
  }

 async function handleSubmit(e) {
    e.preventDefault();
    
    const title = form.title.trim();
    const amount = Number(form.amount);

    if(!title){
        setError('Please enter a title.');
        return;
    }
    if(!amount || amount<= 0){
        setError('Please enter an amount greater than 0.');
        return;
    }

    setError('');
    setSaving(true);
    try {
        await onSubmit({...form,title,amount,note: form.note.trim()});
    } catch {
        setError('Could not save. Please try again.');
        setSaving(false);
    }

  }

  return (
    <form className="tx-form" onSubmit={handleSubmit}>
      {!initialData && (
        <QuickAdd onParsed={handleAiFill} />
      )}
      <div className="segmented" role="group" aria-label="Transaction type">
        <button type="button" className={form.type === 'expense' ? 'active' : ''}
          aria-pressed={form.type === 'expense'} onClick={() => handleTypeChange('expense')}>
          Expense
        </button>
        <button type="button" className={form.type === 'income' ? 'active' : ''}
          aria-pressed={form.type === 'income'} onClick={() => handleTypeChange('income')}>
          Income
        </button>
      </div>

      <div className="form-grid">
        <div className="field">
          <label htmlFor="title">Title</label>
          <div className="input">
            <input id="title" name="title" placeholder="e.g. Swiggy"
              value={form.title} onChange={handleChange} />
          </div>
        </div>

        <div className="field">
          <label htmlFor="amount">Amount</label>
          <div className="input">
            <span className="input-prefix">₹</span>
            <input id="amount" name="amount" type="number" min="0" placeholder="0"
              value={form.amount} onChange={handleChange} />
          </div>
        </div>

        <div className="field">
          <label htmlFor="category">
            Category {aiPicked && <span className="badge b-ai ai-picked">✦ AI picked</span>}
          </label>
          <div className="input">
            <select id="category" name="category" value={form.category} onChange={handleChange}>
              {categories.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>

        <div className="field">
          <label htmlFor="date">Date</label>
          <div className="input">
            <input id="date" name="date" type="date"
              value={form.date} onChange={handleChange} />
          </div>
        </div>

        <div className="field">
          <label htmlFor="payment">Payment method</label>
          <div className="input">
            <select id="payment" name="payment" value={form.payment} onChange={handleChange}>
              {PAYMENT_METHODS.map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
        </div>

        <div className="field">
          <label htmlFor="note">Note <span className="optional">(optional)</span></label>
          <div className="input">
            <input id="note" name="note" placeholder="e.g. dinner"
              value={form.note} onChange={handleChange} />
          </div>
        </div>
      </div>

      {error &&(
        <div className="alert-error" role='alert'>
            <AlertCircle size={18}/>
            {error}
        </div>
      )}

      <div className="form-actions">
        <button type="button" className="btn btn-secondary" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn btn-primary" disabled={saving}>
            <Check size={18} />{saving ? 'Saving...' : 'Save transaction'}
        </button>
      </div>
    </form>
  );
}

export default TransactionForm;