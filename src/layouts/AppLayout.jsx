import { Suspense } from "react";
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
                    {/* Shown for a moment while a page's code downloads. */}
                    <Suspense fallback={<div className="content-loading">Loading…</div>}>
                        <Outlet />
                    </Suspense>
                </div>
            </main>
        </div>
    )
}

export default AppLayout;