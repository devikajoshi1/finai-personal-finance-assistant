import { updateProfile } from 'firebase/auth';
import { AlertCircle, Check, Download, Laptop, Moon, ShieldCheck, Sun } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { usePreferences } from '../hooks/usePreferences';
import { useTheme } from '../hooks/useTheme';
import { useTransactions } from '../hooks/useTransactions';
import { savePreferences } from '../services/preferences';
import { downloadFile, toCsv } from '../utils/csv';
import { todayString } from '../utils/format';
import './Settings.css';

const TABS = [
    { value: 'general', label: 'General' },
    { value: 'data', label: 'Data & privacy' },
];

const THEMES = [
    { value: 'light', label: 'Light', icon: Sun },
    { value: 'dark', label: 'Dark', icon: Moon },
    { value: 'system', label: 'System', icon: Laptop },
];

function Toggle({ checked, onChange, label }) {
    return (
        <button
            type="button"
            role="switch"
            aria-checked={checked}
            aria-label={label}
            className={checked ? 'toggle on' : 'toggle'}
            onClick={() => onChange(!checked)}
        >
            <span />
        </button>
    );
}

function Settings() {
    const [tab, setTab] = useState('general');
    // draft = null until the user edits something. Until then we show saved values.
    const [draft, setDraft] = useState(null);
    const [status, setStatus] = useState('idle'); // idle | saving | saved | error

    const { user, refreshUser } = useAuth();
    const { preferences } = usePreferences();
    const { theme, setTheme } = useTheme();
    const { transactions } = useTransactions();

    const values = draft ?? {
        name: user.displayName ?? '',
        monthlyIncome: preferences.monthlyIncome ? String(preferences.monthlyIncome) : '',
        budgetWarnings: preferences.budgetWarnings,
    };
    const letter = (values.name || user.email)?.[0]?.toUpperCase() ?? '?';

    function change(name, value) {
        setDraft({ ...values, [name]: value });
        setStatus('idle');
    }

    async function handleSave(e) {
        e.preventDefault();
        setStatus('saving');
        try {
            const name = values.name.trim();
            if (name !== (user.displayName ?? '')) {
                await updateProfile(user, { displayName: name });
                refreshUser();
            }
            await savePreferences(user.uid, {
                monthlyIncome: Math.max(0, Number(values.monthlyIncome) || 0),
                budgetWarnings: values.budgetWarnings,
            });
            setDraft(null);
            setStatus('saved');
        } catch {
            setStatus('error');
        }
    }

    function handleCancel() {
        setDraft(null);
        setStatus('idle');
    }

    function handleExport() {
        downloadFile(`finai-transactions-${todayString()}.csv`, toCsv(transactions));
    }

    return (
        <div className="settings">
            <nav className="settings-tabs" aria-label="Settings sections">
                {TABS.map((t) => (
                    <button
                        key={t.value}
                        type="button"
                        className={tab === t.value ? 'active' : ''}
                        aria-current={tab === t.value ? 'page' : undefined}
                        onClick={() => setTab(t.value)}
                    >
                        {t.label}
                    </button>
                ))}
            </nav>

            {tab === 'general' && (
                <form className="settings-main" onSubmit={handleSave}>
                    <section className="card settings-card">
                        <h2>Profile</h2>
                        <div className="settings-profile">
                            <span className="settings-avatar">{letter}</span>
                            <div>
                                <strong>{values.name || 'No name yet'}</strong>
                                <p className="muted">{user.email}</p>
                            </div>
                        </div>
                        <div className="settings-grid">
                            <div className="field">
                                <label htmlFor="set-name">Full name</label>
                                <div className="input">
                                    <input
                                        id="set-name"
                                        value={values.name}
                                        placeholder="Your name"
                                        onChange={(e) => change('name', e.target.value)}
                                    />
                                </div>
                            </div>
                            <div className="field">
                                <label htmlFor="set-email">Email</label>
                                <div className="input">
                                    <input id="set-email" value={user.email ?? ''} disabled />
                                </div>
                                <span className="settings-help">Email can't be changed</span>
                            </div>
                        </div>
                    </section>

                    <section className="card settings-card">
                        <h2>Money preferences</h2>
                        <div className="set-row">
                            <div>
                                <strong>Currency</strong>
                                <p className="muted">Used for all amounts</p>
                            </div>
                            <div className="input set-control">
                                <select aria-label="Currency" disabled value="INR">
                                    <option value="INR">₹ Indian Rupee (INR)</option>
                                </select>
                            </div>
                        </div>
                        <div className="set-row">
                            <div>
                                <label htmlFor="set-income"><strong>Monthly income</strong></label>
                                <p className="muted">Helps AI give better saving tips</p>
                            </div>
                            <div className="input set-control">
                                <span className="input-prefix">₹</span>
                                <input
                                    id="set-income" type="number" min="0" inputMode="numeric"
                                    placeholder="85,000"
                                    value={values.monthlyIncome}
                                    onChange={(e) => change('monthlyIncome', e.target.value)}
                                />
                            </div>
                        </div>
                    </section>

                    <section className="card settings-card">
                        <div>
                            <h2>Appearance</h2>
                            <p className="muted">Choose how FinAI looks. This changes right away.</p>
                        </div>
                        <div className="theme-options" role="radiogroup" aria-label="Theme">
                            {THEMES.map(({ value, label, icon: Icon }) => (
                                <button
                                    key={value}
                                    type="button"
                                    role="radio"
                                    aria-checked={theme === value}
                                    className={theme === value ? 'theme-opt on' : 'theme-opt'}
                                    onClick={() => setTheme(value)}
                                >
                                    <span className={`theme-prev ${value}`}><i /><i /></span>
                                    <span className="theme-label"><Icon size={16} />{label}</span>
                                </button>
                            ))}
                        </div>
                    </section>

                    <section className="card settings-card">
                        <h2>Alerts</h2>
                        <div className="set-row">
                            <div>
                                <strong>Budget warnings</strong>
                                <p className="muted">Show a warning on Budgets when a category passes 80%</p>
                            </div>
                            <Toggle
                                label="Budget warnings"
                                checked={values.budgetWarnings}
                                onChange={(v) => change('budgetWarnings', v)}
                            />
                        </div>
                    </section>

                    {status === 'error' && (
                        <div className="alert-error" role="alert">
                            <AlertCircle size={18} />
                            Could not save. Please try again.
                        </div>
                    )}

                    <div className="settings-actions">
                        {status === 'saved' && (
                            <span className="c-income settings-saved" role="status">
                                <Check size={16} />Saved
                            </span>
                        )}
                        <button
                            type="button" className="btn btn-secondary"
                            disabled={!draft} onClick={handleCancel}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit" className="btn btn-primary"
                            disabled={!draft || status === 'saving'}
                        >
                            {status === 'saving' ? 'Saving...' : 'Save changes'}
                        </button>
                    </div>
                </form>
            )}

            {tab === 'data' && (
                <div className="settings-main">
                    <section className="card settings-card">
                        <h2>Your data</h2>
                        <div className="set-row">
                            <div>
                                <strong>Download my transactions</strong>
                                <p className="muted">
                                    A CSV file you can open in Excel or Google Sheets ({transactions.length} rows)
                                </p>
                            </div>
                            <button
                                type="button" className="btn btn-secondary"
                                disabled={transactions.length === 0}
                                onClick={handleExport}
                            >
                                <Download size={18} />Download CSV
                            </button>
                        </div>
                    </section>
                    <section className="card settings-card">
                        <h2>Privacy</h2>
                        <div className="settings-privacy">
                            <ShieldCheck size={20} className="c-income" />
                            <p>
                                Your transactions, budgets and goals are stored under your own account.
                                Security rules let only you read or change them. Before SMS text is sent
                                to AI, FinAI hides long account numbers.
                            </p>
                        </div>
                    </section>
                </div>
            )}
        </div>
    );
}

export default Settings;
