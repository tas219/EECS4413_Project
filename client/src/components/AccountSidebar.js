import { ChevronDown, LogOut } from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import './AccountSidebar.css';

export default function AccountSidebar({ isSignedIn, onLogout }) {
    return (
        <aside id="account-sidebar" className="account-sidebar">
            <details open>
                <summary>
                    My Account
                    <ChevronDown size={16} aria-hidden="true" />
                </summary>

                <nav aria-label="My Account">
                    <NavLink to="/account/details">Account Details</NavLink>
                    <NavLink to="/account/payment">Payment</NavLink>
                </nav>
            </details>

            <details open>
                <summary>
                    Orders
                    <ChevronDown size={16} aria-hidden="true" />
                </summary>

                <nav aria-label="Orders">
                    <NavLink to="/orders/in-progress">In Progress</NavLink>
                    <NavLink to="/orders/completed">Completed</NavLink>
                    <NavLink to="/orders/cancelled">Cancelled</NavLink>
                </nav>
            </details>

            <div className="account-sidebar__auth">
                {isSignedIn ? (
                    <button
                        type="button"
                        className="account-sidebar__logout"
                        onClick={onLogout}
                    >
                        <LogOut size={16} aria-hidden="true" />
                        Logout
                    </button>
                ) : (
                    <>
                        <Link to="/login">Sign in</Link>
                        <Link to="/register">Create Account</Link>
                    </>
                )}
            </div>
        </aside>
    );
}