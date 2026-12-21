import { Check, RefreshCw, ShieldCheck, Sparkles, TriangleAlert } from "lucide-react";
import { useState } from "react";
import ImportSteps from "../components/ImportSteps";
import ReviewTable from "../components/ReviewTable";
import { useTransactions } from "../hooks/useTransactions";
import { extractTransactions } from "../services/aiService";
import { markDuplicates } from "../utils/duplicates";
import { formatCurrency } from '../utils/format';
import { maskAccountNumbers } from "../utils/mask";
import { getTotals } from '../utils/stats';
import "./Imports.css";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { addManyTransactions } from "../services/transactions";
const TIPS = [
    'Bank debit / credit SMS',
    'UPI alerts (GPay, PhonePe, Paytm)',
    'Credit card spend alerts',
    'Lines copied from a PDF bank statement',
];

const STEP_NUMBER = {
    paste: 1,
    reading: 2,
    review: 3,
};

const ERRORS = {
    none: {
        title: "We couldn't find any transactions in this text.",
        hint: 'Include an amount and a date, like "Rs.450 debited on 02-11-26". OTPs and offers are ignored.',
    },
    failed: {
        title: 'AI could not read your messages right now.',
        hint: 'Check your internet connection and try again.',
    },
};

function toTransaction(row) {
    return {
        type: row.type,
        title: row.title,
        amount: row.amount,
        category: row.category,
        date: row.date,
        payment: row.payment,
        note: row.note,
    };
}

function Imports() {

    const [text, setText] = useState('');
    const lineCount = text.split('\n').filter((line) => line.trim() !== '').length;
    const [step, setStep] = useState('paste');
    const [rows, setRows] = useState([]);
    const [error, setError] = useState('');
    const { transactions } = useTransactions();
    const { user } = useAuth();
    const navigate = useNavigate();
    const [saving, setSaving] = useState(false);
    const [saveFailed, setSaveFailed] = useState(true);


    async function handleExtract() {
        setError('');
        setStep('reading');
        try {
            const safeText = maskAccountNumbers(text);
            const found = await extractTransactions(safeText);
            if (found.length === 0) {
                setError('none');
                setStep('paste');
                return;
            }
            const newRows = found.map((item, i) => ({
                ...item,
                id: i,
                selected: true,
            }));
            setRows(markDuplicates(newRows, transactions));
            setStep('review');
        } catch {
            setError('failed');
            setStep('paste');
        }
    }

    function handleClear() {
        setText('');
        setError('');
    }
    function handleToggle(id) {
        setRows(rows.map((r) =>
            r.id === id ? { ...r, selected: !r.selected } : r
        ));
    }

    function handleToggleAll() {
        const allSelected = rows.every((r) => r.selected);
        setRows(rows.map((r) => ({ ...r, selected: !allSelected })));
    }
    function handleCategory(id, category) {
        setRows(rows.map((r) =>
            r.id === id ? { ...r, category } : r
        ));
    }

    async function handleSave() {
        setSaving(true);
        setSaveFailed(false);
        try {
            const list = chosen.map(toTransaction);
            await addManyTransactions(user.uid, list);
            navigate('/transactions')
        } catch {
            setSavingFailed(true);
            setSaving(false);
        }
    }

    let buttonLabel = 'Extract transactions';
    if (step === 'reading') buttonLabel = 'Extracting…';
    else if (error) buttonLabel = 'Try again';

    const chosen = rows.filter((r) => r.selected);
    const chosenTotals = getTotals(chosen);

    return (
        <div className="imports">
            <ImportSteps current={STEP_NUMBER[step]} />

            {step !== 'review' && (
                <div className="import-split">
                    <section className="import-card">
                        {text && (
                            <span className="badge b-neutral paste-count">
                                {lineCount} messages · {text.length} chars
                            </span>
                        )}
                        <h2 className="import-title">
                            Paste your messages
                        </h2>
                        <p className="import-sub">
                            Bank SMS, UPI alerts, or text copied from a PDF statement
                        </p>
                        <textarea
                            className={error ? 'paste-box paste-error' : 'paste-box'}
                            aria-label="Bank message"
                            spellCheck={false}
                            placeholder="Paste your bank SMS here..."
                            value={text}
                            onChange={(e) => setText(e.target.value)}
                            readOnly={step === 'reading'}
                        />
                        {error && (
                            <div className="alert-error" role="alert">
                                <TriangleAlert size={18} />
                                <div>
                                    <p className="alert-title">
                                        {ERRORS[error].title}
                                    </p>
                                    <p className="alert-hint">
                                        {ERRORS[error].hint}
                                    </p>
                                </div>
                            </div>
                        )}
                        <div className="import-foot">
                            {step === 'reading' ? (
                                <span className="reading-text">
                                    <span className="spinner" />
                                    AI is reading {lineCount} messages…
                                </span>
                            ) : (
                                <span className="muted">
                                    AI only reads the text — nothing
                                    is saved until you review it.
                                </span>
                            )}
                            {text && step !== 'reading' && (
                                <button className="btn btn-secondary" type="button" onClick={handleClear}>
                                    Clear
                                </button>
                            )}
                            <button
                                type="button"
                                className="btn btn-ai"
                                onClick={handleExtract}
                                disabled={!text.trim() || step === 'reading'}
                            >
                                {error ? <RefreshCw size={18} /> : <Sparkles size={18} />}
                                {buttonLabel}
                            </button>
                        </div>
                    </section>
                    <aside className="import-side">
                        <section className="import-card">
                            <h2 className="import-title">
                                What can I paste?
                            </h2>
                            <ul className="tip-list">
                                {TIPS.map((tip) => (
                                    <li key={tip}>
                                        <Check size={18} /> {tip}
                                    </li>
                                ))}
                            </ul>
                        </section>
                        <section className="import-card privacy-card">
                            <span className="privacy-icon">
                                <ShieldCheck size={18} />
                            </span>
                            <div>
                                <p className="privacy-title">Your privacy</p>
                                <p className="import-sub">
                                    Account numbers are masked. Only the transactions you approve are saved to your account.
                                </p>
                            </div>
                        </section>
                    </aside>
                </div>
            )}

            {step === 'review' && (
                <>
                    <div className="alert-success" role="status">
                        <Check size={18} />
                        <span>
                            AI found <b>{rows.length} transactions</b>
                            {' '}in your text. Check them, fix anything
                            wrong, then save.
                        </span>
                    </div>
                    <ReviewTable
                        rows={rows}
                        onToggle={handleToggle}
                        onToggleAll={handleToggleAll}
                        onCategory={handleCategory}
                    >
                        <div className="review-foot">
                            {saveFailed && (
                                <p className="alert-error save-error" role="alert">
                                    Could not save. Check your internet and try again.
                                </p>
                            )}
                            <span className="muted">
                                {chosen.length} of {rows.length} selected
                                {' · Total '}
                                <b className="c-expense">
                                    − {formatCurrency(chosenTotals.expenses)}
                                </b>
                                {' · '}
                                <b className="c-income">
                                    + {formatCurrency(chosenTotals.income)}
                                </b>
                            </span>
                            <button
                                type="button"
                                className="btn btn-secondary"
                                onClick={() => setStep('paste')}
                            >
                                Back to edit
                            </button>

                            <button
                                type="button"
                                className="btn btn-primary"
                                onClick={handleSave}
                                disabled={chosen.length === 0 || saving}
                            >
                                <Check size={18} />
                                {saving
                                    ? 'Saving…'
                                    : `Save ${chosen.length} transactions`}
                            </button>

                        </div>
                    </ReviewTable>
                </>
            )}
        </div>
    );
}
export default Imports;