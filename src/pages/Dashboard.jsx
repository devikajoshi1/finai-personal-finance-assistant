import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
    Plus,
    Sparkles,
    Target,
    TrendingDown,
    TrendingUp,
    Upload,
    Wallet,
} from 'lucide-react';
import './Dashboard.css';
import Modal from '../components/Modal';
import TransactionForm from '../components/TransactionForm';
import { useAuth } from '../hooks/useAuth';
import { addTransaction } from '../services/transactions';
import { useTransactions } from '../hooks/useTransactions';
import {
    filterByPeriod,
    getCategoryBreakdown,
    getMonthlySeries,
    getTotals,
} from '../utils/stats';
import StatCard from '../components/StatCard';
import { formatCurrency } from '../utils/format';
import IncomeExpenseChart from '../components/IncomeExpenseChart';
import CategoryDonut from '../components/CategoryDonut';
import RecentTransactions from '../components/RecentTransactions';
import AiInsightCard from '../components/AiInsightCard';
import DashboardSkeleton from '../components/DashboardSkeleton';
import EmptyState from "../components/EmptyState";
const PERIODS = [
    { value: 'month', label: 'This month', text: 'this month' },
    { value: '3months', label: '3 months', text: 'in 3 months' },
    { value: 'year', label: 'Year', text: 'this year' },
];

function Dashboard() {

    const [period, setPeriod] = useState('month');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const {user} = useAuth();

    const { transactions, loading } = useTransactions();
    const periodTx = filterByPeriod(transactions, period);
   

    const allTime = getTotals(transactions);
    const totals = getTotals(periodTx);
    const monthly = getMonthlySeries(transactions);
    const recent = transactions.slice(0, 5);
    const categories = getCategoryBreakdown(periodTx);

    const periodText = PERIODS.find((p)=> p.value === period).text;
    const netSign = totals.balance >= 0 ? '+' : '−';
    const netText = `${netSign}${formatCurrency(
        Math.abs(totals.balance)
    )} ${periodText}`;
    const netClass =
        totals.balance >= 0 ? 'c-income' : 'c-expense';

    async function handleAdd(data){
        await addTransaction(user.uid, data);
        setIsModalOpen(false);
    }

    return (
        <div className="dashboard">
            <div className="dash-toolbar">
                <div className="segmented" role="group" aria-label="Period">
                    {PERIODS.map((p) => (
                        <button
                            className={period === p.value ? 'active' : ''}
                            key={p.value}
                            type="button"
                            aria-pressed={period === p.value}
                            onClick={() => setPeriod(p.value)}
                        >
                            {p.label}
                        </button>
                    ))}
                </div>
                <div className="dash-actions">
                    <Link to="/imports" className='btn btn-secondary'>
                        <Upload size={18} />Import SMS
                    </Link>
                    <button 
                        type="button"
                        className="btn btn-primary"
                        onClick={()=>setIsModalOpen(true)}
                    >
                        <Plus size={18}/>Add transaction
                    </button>
                </div>
            </div>
            {loading && <DashboardSkeleton />}

            {!loading && transactions.length === 0 && (
                <EmptyState
                    icon={Sparkles}
                    title="Welcome to FinAI"
                    text="Add your first transaction and your dashboard will come to life."
                >
                    <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() => setIsModalOpen(true)}
                    >
                        <Plus size={18} /> Add transaction
                    </button>
                </EmptyState>
            )}

            {!loading && transactions.length > 0 && (
            <>
            <div className="stat-grid">
                <StatCard
                    label="Total balance"
                    value={formatCurrency(allTime.balance)}
                    icon={Wallet}
                    iconClass="b-primary"
                    sub={netText}
                    subClass={netClass}
                />
                <StatCard
                    label="Income"
                    value={formatCurrency(totals.income)}
                    icon={TrendingUp}
                    iconClass="b-income"
                    sub={`Money in ${periodText}`}
                    subClass="muted"
                />
                <StatCard
                    label="Expenses"
                    value={formatCurrency(totals.expenses)}
                    icon={TrendingDown}
                    iconClass="b-expense"
                    sub={`Money out ${periodText}`}
                    subClass="muted"
                />
                <StatCard
                    label="Savings rate"
                    value={`${totals.savingsRate.toFixed(1)}%`}
                    icon={Target}
                    iconClass="b-ai"
                    sub="of your income saved"
                    subClass="muted"
                />
            </div>

            <div className="dash-split">
                <section className="dash-card">
                    <div className="card-head">
                        <div>
                            <h2 className="card-title">
                                Income vs Expense
                            </h2>
                            <p className="card-sub">
                                Monthly trend · last 6 months
                            </p>
                        </div>
                        <div className="chart-legend">
                            <span>
                                <span className="dot dot-income"/>
                                Income
                            </span>
                            <span>
                                <span className="dot dot-expense" />
                                Expense
                            </span>
                        </div>
                    </div>
                    <IncomeExpenseChart data={monthly} />
                </section>

                <section className="dash-card">
                    <div>
                        <h2 className="card-title">
                            Spending by category
                        </h2>
                        <p className="card-sub">
                            Expenses {periodText}
                        </p>
                    </div>
                    {categories.length > 0 ? (
                        <CategoryDonut data={categories}/>
                    ):(
                        <p className="card-sub">No spending {periodText} yet.</p>
                    )}
                </section>

            </div>

            <div className="dash-split">
                <RecentTransactions transactions={recent}/>
                <AiInsightCard
                    savingsRate={totals.savingsRate}
                    topCategory={categories[0]}
                    periodText={periodText}
                />
            </div>
            </>
            )}

            {isModalOpen && (
                <Modal
                    title = "Add transaction"
                    subtitle= "Type it like a message - AI fills the rest."
                    onClose={()=> setIsModalOpen(false)}
                >
                    <TransactionForm
                        onSubmit={handleAdd}
                        onCancel={()=> setIsModalOpen(false)}
                    />
                </Modal>
            )}

        </div>
    );
}

export default Dashboard;