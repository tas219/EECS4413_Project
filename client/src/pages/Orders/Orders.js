import { useEffect, useState } from 'react';
import { Link, NavLink, useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

import { useAuth } from '../UserAccount/AuthContext';
import { money } from '../Checkout/CheckoutStorage';
import { formatOrderDate, statusLabels } from './OrderDisplay';

import './Orders.css';

export default function Orders() {
    const { filter } = useParams();
    const { user, logout, loading: authLoading } = useAuth();
    const navigate = useNavigate();

    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        if (authLoading) return;

        if (!user) {
            setLoading(false);
            return;
        }

        let active = true;

        const loadOrders = async () => {
            try {
                setLoading(true);
                setError('');

                const token = localStorage.getItem('gloriosaToken');

                const response = await axios.get('/api/orders', {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                if (active) {
                    setOrders(response.data.orders);
                }
            } catch (err) {
                if (active) {
                    setError(
                        err.response?.data?.message ||
                        'Unable to load your orders.'
                    );
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        loadOrders();

        return () => {
            active = false;
        };
    }, [user, authLoading]);

    const filteredOrders = orders.filter(order => {
        switch (filter) {
            case 'in-progress':
                return (
                    order.status === 'placed' ||
                    order.status === 'shipped'
                );

            case 'completed':
                return order.status === 'delivered';

            case 'cancelled':
                return order.status === 'cancelled';

            default:
                return true;
        }
    });

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    if (authLoading) {
        return (
            <section className="container orders-page">
                <p>Loading your account...</p>
            </section>
        );
    }

    if (!user) {
        return (
            <section className="container orders-page">
                <h1>My Orders</h1>
                <p>Please sign in to view your purchase history.</p>
                <Link to="/login">Sign In</Link>
            </section>
        );
    }

    return (
        <div className="container orders-page">
            <h1>My Orders</h1>

            <div className="orders-layout">

                <aside className="orders-sidebar">
                    <h2>My Orders</h2>

                    <div className="orders-sidebar-links">
                        <NavLink to="/orders/all">
                            All Orders
                        </NavLink>

                        <NavLink to="/orders/in-progress">
                            In Progress
                        </NavLink>

                        <NavLink to="/orders/completed">
                            Completed
                        </NavLink>

                        <NavLink to="/orders/cancelled">
                            Cancelled
                        </NavLink>
                    </div>

                    <button
                        type="button"
                        className="orders-sidebar-logout"
                        onClick={handleLogout}
                    >
                        Sign Out
                    </button>
                </aside>

                <section>
                    {loading ? (
                        <p>Loading your orders...</p>
                    ) : error ? (
                        <p role="alert">{error}</p>
                    ) : (
                        <>
                            <div className="orders-results">
                                {filteredOrders.length}{' '}
                                {filteredOrders.length === 1
                                    ? 'Order'
                                    : 'Orders'}
                            </div>

                            {filteredOrders.length === 0 ? (
                                <div>
                                    <p>No orders found.</p>

                                    <Link to="/">
                                        Continue Shopping
                                    </Link>
                                </div>
                            ) : (
                                <div className="orders-grid">
                                    {filteredOrders.map(order => (
                                        <article
                                            className="order-card"
                                            key={order.orderNumber}
                                        >
                                            <h2>
                                                <Link
                                                    to={`/orders/details/${encodeURIComponent(
                                                        order.orderNumber
                                                    )}`}
                                                >
                                                    {order.orderNumber}
                                                </Link>
                                            </h2>

                                            <p>
                                                <strong>Status:</strong>{' '}
                                                {statusLabels[order.status] ||
                                                    order.status}
                                            </p>

                                            <p>
                                                <strong>Order Date:</strong>{' '}
                                                {formatOrderDate(
                                                    order.createdAt
                                                )}
                                            </p>

                                            <p>
                                                <strong>Items:</strong>{' '}
                                                {order.items.reduce(
                                                    (total, item) =>
                                                        total + item.quantity,
                                                    0
                                                )}
                                            </p>

                                            <p>
                                                <strong>Total:</strong>{' '}
                                                {money(
                                                    order.totals.totalCents
                                                )}
                                            </p>

                                            <Link
                                                to={`/orders/details/${encodeURIComponent(
                                                    order.orderNumber
                                                )}`}
                                            >
                                                View Order Details
                                            </Link>
                                        </article>
                                    ))}
                                </div>
                            )}
                        </>
                    )}
                </section>
            </div>
        </div>
    );
}