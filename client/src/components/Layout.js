// src/components/Layout.js
import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Header from './Header';
import Navbar from './Navbar';
import AccountSidebar from './AccountSidebar';
import '../pages/Orders/Orders.css';

export default function Layout() {
    const { pathname } = useLocation();
    const [sidebarOpen, setSidebarOpen] = useState(
        () => pathname.startsWith('/account/') || pathname.startsWith('/orders/')
    );

    return (
        <div>
            <Header />

            <Navbar
                sidebarOpen={sidebarOpen}
                onToggleSidebar={() => setSidebarOpen(open => !open)}
            />

            <div className={sidebarOpen ? 'site-content site-content--sidebar' : 'site-content'}>
                {sidebarOpen && <AccountSidebar isSignedIn={false} />}
                <main className="site-page">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}