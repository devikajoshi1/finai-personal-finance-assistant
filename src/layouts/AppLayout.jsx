import { Outlet } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import "../layouts/AppLayout.css";
import Topbar from "../components/Topbar";

function AppLayout() {
    return (
        <div className="app-layout">
            <Sidebar />
            <main className="main">
                <Topbar />
                <div className="content">
                    <Outlet />
                </div>
            </main>
        </div>
    )
}

export default AppLayout;