import { Sparkles } from "lucide-react";
import "./InsightHero.css";
import { formatCurrency } from "../utils/format";

function biggestChange(categories) {
    const changed = categories.filter((c) => c.change !== null);
    if (changed.length === 0) return null;
    return changed.reduce((a, b) =>
        Math.abs(b.change) > Math.abs(a.change) ? b : a
    );
}

function changeText(c) {
    if (!c) return '—';
    const arrow = c.change > 0 ? '↑' : '↓';
    return `${c.category} ${arrow} ${Math.abs(c.change)}%`;
}
function InsightHero({ insight, report, monthName }) {
    const big = biggestChange(report.categories);
    const tiles = [
        { label: 'Saved', value: formatCurrency(report.totals.balance) },
        { label: 'Spent', value: formatCurrency(report.totals.expenses) },
        { label: 'Biggest change', value: changeText(big) },
        { label: 'Money score', value: `${insight.score} / 100` },
    ];

    return(
        <section className="ins-hero">
            <p className="ins-kicker">
                <Sparkles size={16}/>AI summary · {monthName}
            </p>
            <h2 className="ins-headline">{insight.headline}</h2>
            <p className="ins-summary">{insight.summary}</p>

            <div className="ins-tiles">
                {tiles.map((t)=>(
                    <div className="ins-tile" key={t.label}>
                        <span>{t.label}</span>
                        <strong>{t.value}</strong>
                    </div>
                ))}
            </div>

        </section>
    );
}

export default InsightHero;