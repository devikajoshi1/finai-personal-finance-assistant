import { Calendar, Check, Lightbulb, RefreshCw, Sparkles, TriangleAlert } from "lucide-react";
import { useState } from "react";
import { Link } from 'react-router-dom';
import CategoryCompare from "../components/CategoryCompare";
import InsightHero from "../components/InsightHero";
import InsightsLoading from "../components/InsightsLoading";
import { useInsight } from "../hooks/useInsight";
import { useTransactions } from "../hooks/useTransactions";
import { formatCurrency, formatMonth, todayString } from "../utils/format";
import { getMonthReport } from "../utils/stats";
import "./Insights.css";

function generatedText(insight) {
    const raw = insight.createdAt;
    const date = raw?.toDate ? raw.toDate() : raw;
    if (!date) return '';
    const day = date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
    const time = date.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });
    return `Generated ${day} at ${time} from ${insight.count} transactions`;
}

function Insights() {
    const thisMonth = todayString().slice(0, 7);
    const [month, setMonth] = useState(thisMonth);
    const { transactions } = useTransactions();
    const { status, insight, generate } = useInsight(month);

    const months = [...new Set([
        thisMonth,
        ...transactions.map((t) => t.date.slice(0, 7)),
    ])].sort().reverse();

    const report = getMonthReport(transactions, month);

    const tipTotal = (insight?.tips ?? [])
        .reduce((sum, t) => sum + t.saving, 0);

    return (
        <div className="insights">
            <div className="ins-toolbar">
                <div className="input filter-select">
                    <Calendar size={18} />
                    <select
                        aria-label="Month"
                        value={month}
                        onChange={(e) => setMonth(e.target.value)}
                    >
                        {months.map((m) => (
                            <option key={m} value={m}>
                                {formatMonth(m)}
                            </option>
                        ))}
                    </select>
                </div>
                {status === 'ready' && (
                    <>
                        <span className="muted ins-meta">
                            {generatedText(insight)}
                        </span>
                        <button
                            className="btn btn-secondary ins-regen"
                            type="button"
                            onClick={() => generate(report)}
                        >
                            <RefreshCw size={18} /> Regenerate
                        </button>
                    </>
                )}
            </div>

            {(status === 'loading' || status === 'generating') && (
                <InsightsLoading
                    generating={status === 'generating'}
                    monthName={formatMonth(month)}
                    count={report.count}
                />
            )}

            {status === 'error' && (
                <section className="ins-card ins-error" role="alert">
                    <span className="ins-error-icon">
                        <TriangleAlert size={28} />
                    </span>
                    <h2>Couldn't create your insights</h2>
                    <p className="muted">
                        The AI service didn't respond. Your data is
                        safe, so please try again in a moment.
                    </p>
                    <div className="ins-error-actions">
                        <Link to="/" className="btn btn-secondary">
                            Back to dashboard
                        </Link>
                        <button
                            type="button"
                            className="btn btn-ai"
                            onClick={() => generate(report)}
                        >
                            <RefreshCw size={18} /> Try again
                        </button>
                    </div>
                </section>
            )}

            {status === 'empty' && (
                <section className="ins-empty">
                    <Sparkles size={24} />
                    <h2>No insight for {formatMonth(month)} yet</h2>
                    <p className="muted">
                        AI will read your {report.count} transactions and write your monthly check-up.
                    </p>
                    <button
                        className="btn btn-ai"
                        type="button"
                        onClick={() => generate(report)}
                        disabled={report.count === 0}
                    >
                        <Sparkles size={18} /> Generate insights
                    </button>
                </section>
            )}
            {status === 'ready' && (
                <InsightHero
                    insight={insight}
                    report={report}
                    monthName={formatMonth(month)}
                />
            )}

            {status === 'ready' && (
                <div className="ins-split">
                    <section className="ins-card">
                        <h2 className="ins-card-title">
                            Where your money went
                        </h2>
                        <p className="ins-card-sub">
                            vs {formatMonth(report.previous)}
                        </p>
                        <CategoryCompare categories={report.categories} />
                    </section>

                    <section className="ins-card">
                        <h2 className="ins-card-title">Things to watch</h2>
                        <p className="ins-card-sub">AI spotted these patterns</p>
                        <ul className="watch-list">
                            {insight.watch.map((w) => (
                                <li
                                    key={w.title}
                                    className={`watch-item watch-${w.kind}`}
                                >
                                    {w.kind === 'good'
                                        ? <Check size={18} />
                                        : <TriangleAlert size={18} />}
                                    <div>
                                        <p className="watch-title">{w.title}</p>
                                        <p className="watch-detail">{w.detail}</p>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </section>
                </div>
            )}
            {status === 'ready' && (
                <section className="ins-card">
                    <h2 className="ins-card-title">Saving tips</h2>
                    <p className="ins-card-sub">
                        Based on your spending · could save up to
                        {' '}{formatCurrency(tipTotal)}/month
                    </p>
                    <ul className="tip-grid">
                        {insight.tips.map((t) => (
                            <li key={t.title} className="tip-card">
                                <span className="tip-icon">
                                    <Lightbulb size={18} />
                                </span>
                                <div>
                                    <p className="watch-title">{t.title}</p>
                                    <p className="tip-detail">{t.detail}</p>
                                    <p className="tip-save">
                                        Save ~{formatCurrency(t.saving)}
                                    </p>
                                </div>
                            </li>
                        ))}
                    </ul>
                </section>
            )}

        </div>
    );
}

export default Insights;