import { NavLink } from "react-router-dom"
import {
  LayoutDashboard, ArrowLeftRight, Upload, Sparkles,
  PieChart, Target, Settings, LogOut,
} from 'lucide-react';
import { signOut } from "firebase/auth";
import { auth } from "../services/firebase";

import "./Sidebar.css";

const links = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/transactions', label: 'Transactions', icon: ArrowLeftRight },
  { to: '/imports', label: 'Import SMS', icon: Upload },
  { to: '/insights', label: 'AI Insights', icon: Sparkles },
  { to: '/budgets', label: 'Budgets', icon: PieChart },
  { to: '/goals', label: 'Savings Goals', icon: Target },
  { to: '/settings', label: 'Settings', icon: Settings },
];

function Sidebar() {

    async function handleLogout(){
        await signOut(auth);
    }

    return(
        <aside className="sidebar">
            <div className="logo">
                <span className="logo-mark"><Sparkles size={18} /></span>
                FinAI
            </div>

            {links.map((link)=>(
                <NavLink key={link.to} to={link.to} className="nav-item">
                    <link.icon size={20}/>
                    {link.label}
                </NavLink>
            ))}

            <div className="spacer"></div>

            <button className="nav-item" onClick={handleLogout}>
                <LogOut size={20} />
                Log out
            </button>
        </aside>
    );
}

export default Sidebar;