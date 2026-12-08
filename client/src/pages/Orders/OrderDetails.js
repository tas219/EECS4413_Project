import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import axios from 'axios';

import { useAuth } from '../UserAccount/AuthContext';
import { OrderItems, OrderTotals } from '../Checkout/OrderSummary';
import { formatOrderDate, orderAddress, statusLabels } from './OrderDisplay';

import '../Checkout/Checkout.css';
import './Orders.css';

const steps = [
    { status: 'placed', label: 'Order Placed' },
    { status: 'shipped', label: 'Order Shipped' },
    { status: 'delivered', label: 'Order Delivered' }
];

export default function OrderDetails() {
    const { orderNumber } = useParams();
    const { user, loading: authLoading } = useAuth();

    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        if (authLoading) return;

        if (!user) {
            setOrder(null);
            setLoading(false);
            return;
        }

        let active = true;

        async function loadOrder() {
            setLoading(true);
            setError('');
            setOrder(null);

            try {
                const token = localStorage.getItem('gloriosaToken');

                const response = await axios.get(
                    `/api/orders/${encodeURIComponent(orderNumber)}`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                if (active) {
                    setOrder(response.data.order);
                }
            } catch (err) {
                if (active) {
                    setError(
                        err.response?.data?.message ||
                        'Unable to load order details.'
                    );
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        }

        loadOrder();

        return () => {
            active = false;
        };
    }, [orderNumber, user, authLoading]);

    if (authLoading) {
        return (
            <section className="container orders-page">
                <h1>Order Details</h1>
                <p>Loading your account...</p>
            </section>
        );
    }

    if (!user) {
        return (
            <section className="container orders-page">
                <h1>Order Details</h1>
                <p>Please sign in to view your order.</p>
                <Link to="/login">Sign In</Link>
            </section>
        );
    }

    if (loading) {
        return (
            <section className="container orders-page">
                <h1>Order Details</h1>
                <p>Loading your order...</p>
            </section>
        );
    }

    if (error || !order) {
        return (
            <section className="container orders-page">
                <h1>Order unavailable</h1>
                <p role="alert">
                    {error || 'Order not found.'}
                </p>
                <Link to="/orders/all">Go to Orders</Link>
            </section>
        );
    }

    const shipping = {
        ...order.shippingAddress,
        ...order.customer
    };

    const billing = {
        ...order.billingAddress,
        ...order.customer
    };

    const items = order.items.map(item => ({
        ...item,
        id: item.productId
    }));

    const { totals, status } = order;

    const currentStep = steps.findIndex(
        step => step.status === status
    );

    const itemCount = items.reduce(
        (total, item) => total + item.quantity,
        0
    );

    const category = {
        delivered: 'completed',
        cancelled: 'cancelled'
    }[status] ?? 'in-progress';

    return (
        <div className="container checkout-layout orders-page">

            <section className="checkout-panel order-details">

                <Link to={`/orders/${category}`}>
                    Back to Orders
                </Link>

                <h1>Order Number: {order.orderNumber}</h1>

                <p>
                    <strong>
                        Order Status: {statusLabels[status] || status}
                    </strong>
                </p>

                <p>
                    Order Date: {formatOrderDate(order.createdAt)}
                </p>

                {status === 'cancelled' ? (
                    <p>This order was cancelled.</p>
                ) : (
                    <ol
                        className="order-tracking"
                        aria-label="Order tracking"
                    >
                        {steps.map((step, index) => (
                            <li
                                key={step.status}
                                className={
                                    index <= currentStep
                                        ? 'order-step--reached'
                                        : undefined
                                }
                                aria-current={
                                    index === currentStep
                                        ? 'step'
                                        : undefined
                                }
                            >
                                <span
                                    className="order-step-dot"
                                    aria-hidden="true"
                                >
                                    {index <= currentStep ? '✓' : ''}
                                </span>

                                <span>{step.label}</span>
                            </li>
                        ))}
                    </ol>
                )}

                <h2>Shipping Address</h2>

                <dl className="checkout-address">

                    <dt>Name</dt>
                    <dd>
                        {shipping.firstName} {shipping.lastName}
                    </dd>

                    <dt>Address</dt>
                    <dd>{orderAddress(shipping)}</dd>

                    <dt>Phone</dt>
                    <dd>{shipping.phone}</dd>

                    <dt>Email</dt>
                    <dd>{shipping.email}</dd>

                </dl>

                <h2>Billing Address</h2>

                <dl className="checkout-address">

                    <dt>Name</dt>
                    <dd>
                        {billing.firstName} {billing.lastName}
                    </dd>

                    <dt>Address</dt>
                    <dd>{orderAddress(billing)}</dd>

                    <dt>Phone</dt>
                    <dd>{billing.phone}</dd>

                </dl>

                <h2>Payment Information</h2>

                <dl className="checkout-address">

                    <dt>Payment method</dt>
                    <dd>Demo Credit/Debit Card</dd>

                    <dt>Payment date</dt>
                    <dd>{formatOrderDate(order.createdAt)}</dd>

                </dl>

            </section>

            <aside className="checkout-panel checkout-panel--pink">

                <h2>Order Summary</h2>

                <p>
                    <strong>
                        Order Number: {order.orderNumber}
                    </strong>
                </p>

                <p>
                    <strong>Items ({itemCount})</strong>
                </p>

                <OrderItems items={items} />

                <OrderTotals totals={totals} />

            </aside>

        </div>
    );
}