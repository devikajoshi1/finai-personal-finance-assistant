import { Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import { useInsight } from "../hooks/useInsight";
import { formatCurrency, todayString } from "../utils/format";
import "./AiInsightCard.css";

function AiInsightCard({ savingsRate, topCategory, periodText }) {

    const { status, insight } = useInsight(todayString().slice(0, 7));
    const hasInsight = status === 'ready';

    return (
        <section className="dash-card ai-card">
            <div className="ai-head">
                <span className="ai-icon">
                    <Sparkles size={18} />
                </span>
                <h2 className="card-title">AI Insight</h2>
            </div>

            <p className="ai-main">
                {hasInsight
                    ? insight.headline
                    : `You saved ${savingsRate.toFixed(0)}% of your income ${periodText}.`}
            </p>

            <ul className="ai-points">
                {hasInsight
                    ? insight.watch.slice(0, 2).map((w) => (
                        <li key={w.title}>{w.title}</li>
                    ))
                    : topCategory && (
                        <li>
                            Your biggest spend is {topCategory.category}:{' '}
                            {formatCurrency(topCategory.amount)}
                        </li>
                    )}
            </ul>

            <Link to="/insights" className="btn btn-secondary ai-link">
                <Sparkles size={16} /> See full insights
            </Link>
        </section>
    );
}

export default AiInsightCard;