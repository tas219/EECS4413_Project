
import React from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../UserAccount/AuthContext";
import "./admin.css";

const menuItems = [
    { name: "Overview", icon: "◇" },
    { name: "Orders", icon: "◇" },
    { name: "Products", icon: "◇" },
    { name: "Inventory", icon: "◇" },
    { name: "Customers", icon: "◇" },
    { name: "Communications", icon: "◇" },
];

function AdminSidebar({ activePage, setActivePage }) {
    const navigate = useNavigate();
    const { logout } = useAuth();

    const handleLogout = () => {
        logout();
        navigate("/login", { replace: true });
    };

    return (
        <aside className="admin-sidebar">
            <div className="admin-brand">
                <h1>GLORIOSA</h1>
                <span>STORE ADMIN</span>
            </div>

            <p className="admin-menu-label">WORKSPACE</p>

            <nav className="admin-navigation">
                {menuItems.map((item) => (
                    <button
                        key={item.name}
                        className={`admin-nav-item ${
                            activePage === item.name ? "active" : ""
                        }`}
                        onClick={() => setActivePage(item.name)}
                    >
                        <span>{item.icon}</span>
                        {item.name}
                    </button>
                ))}
            </nav>

            <div className="admin-sidebar-bottom">

                <button
                    className="admin-logout"
                    onClick={handleLogout}
                >
                    ↪ Logout
                </button>
            </div>
        </aside>
    );
}

export default AdminSidebar;
