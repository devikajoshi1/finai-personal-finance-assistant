import { Sparkles } from "lucide-react";
import "./AiInsightCard.css";
import { Link } from "react-router-dom";
import { formatCurrency } from "../utils/format";

function AiInsightCard({savingsRate, topCategory,periodText}){
    return(
        <section className="dash-card ai-card">
            <div className="ai-head">
                <span className="ai-icon">
                    <Sparkles size={18}/>
                </span>
                <h2 className="card-title">AI Insight</h2>
            </div>

            <p className="ai-main">
                You saved {savingsRate.toFixed(0)}% of your income {periodText}.
            </p>

            {topCategory &&(
                <ul className="ai-points">
                    <li>
                            Your biggest spend is{' '}
                            {topCategory.category}:{' '}
                            {formatCurrency(topCategory.amount)}{' '}
                            ({topCategory.percent}%).
                    </li>
                </ul>
            )}

            <Link to="/insights" className="btn btn-secondary ai-link">
                <Sparkles size={16} /> See full insights
            </Link>
        </section>
    );
}

export default AiInsightCard;