import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { getBadgeClass } from "../utils/categories";
import { formatCurrency, formatDate } from "../utils/format";
import "./RecentTransactions.css";

function RecentTransactions({ transactions }){
    return(
        <section className="dash-card">
            <div className="card-head">
                <div>
                    <h2 className="card-title">
                        Recent transactions
                    </h2>
                    <p className="card-sub">Last 5</p>
                </div>
                <Link to="/transactions" className="view-all">
                    View all<ArrowRight size={16}/>
                </Link>
            </div>

            <ul className="recent-list">
                {transactions.map((t)=>{
                    const isIncome = t.type === 'income';
                    const badge = getBadgeClass(t.category, t.type);

                    return(
                        <li className="recent-row" key={t.id}>
                            <span className="tx-avatar">
                                {t.title[0].toUpperCase()}
                            </span>
                            <div className="recent-info">
                                <div className="tx-title">{t.title}</div>
                                <div className="tx-note">
                                    {formatDate(t.date)} · {t.payment}
                                </div>
                            </div>
                            <span className={`badge ${badge}`}>
                                {t.category}
                            </span>
                            <span className={`recent-amt ${isIncome ? 'c-income' : 'c-expense'}`}>
                                {isIncome ? '+ ' : '− '}
                                {formatCurrency(t.amount)}
                            </span>
                        </li>
                    );
                })}
            </ul>

        </section>
    );
}

export default RecentTransactions;