import { useLocation } from "react-router-dom"
import { useAuth } from "../hooks/useAuth";
import "./Topbar.css";

const pageInfo = {
  '/': { title: 'Dashboard', sub: 'Welcome back 👋 Here is your month.' },
  '/transactions': { title: 'Transactions', sub: 'All your income and expenses in one place' },
  '/imports': { title: 'Import from SMS or statement', sub: 'Paste bank messages — AI turns them into transactions' },
  '/insights': { title: 'AI Insights', sub: 'Your monthly money check-up, written by AI' },
  '/budgets': { title: 'Budgets', sub: 'Monthly limits for each category' },
  '/goals': { title: 'Savings Goals', sub: 'Save for what matters — AI tells you how much each month' },
  '/settings': { title: 'Settings', sub: 'Your profile and app preferences' },
};


function Topbar(){
    const location = useLocation();
    const info = pageInfo[location.pathname] ?? {title:'', sub:''};
    const {user} = useAuth();
    const letter = (user?.displayName || user?.email)?.[0]?.toUpperCase() ?? '?';
    return(
        <header className="topbar">
            <div className="topbar-titles">
                <h1>{info.title}</h1>
                <p>{info.sub}</p>
            </div>
            <div className="avatar">{letter}</div>
        </header>
    )
}

export default Topbar;