import { Link, useParams } from 'react-router-dom';
import { findOrder } from '../Checkout/CheckoutStorage';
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
    const order = findOrder(orderNumber);

    if (!order) {
        return (
            <section className="container orders-page">
                <h1>Order unavailable</h1>
                <p>Open an order from your order list in this tab.</p>
                <Link to="/orders/in-progress">Go to Orders</Link>
            </section>
        );
    }

    const { shipping, items, totals, status } = order;
    const currentStep = steps.findIndex(step => step.status === status);
    const itemCount = items.reduce((total, item) => total + item.quantity, 0);

    const category = {
        delivered: 'completed',
        cancelled: 'cancelled'
    }[status] ?? 'in-progress';

    return (
        <div className="container checkout-layout orders-page">
            <section className="checkout-panel order-details">
                <Link to={`/orders/${category}`}>Back to Orders</Link>

                <h1>Order Number: {order.orderNumber}</h1>
                <p><strong>Order Status: {statusLabels[status]}</strong></p>
                <p>Order Date: {formatOrderDate(order.placedAt)}</p>

                {status === 'cancelled' ? (
                    <p>This order was cancelled.</p>
                ) : (
                    <ol className="order-tracking" aria-label="Order tracking">
                        {steps.map((step, index) => (
                            <li
                                key={step.status}
                                className={index <= currentStep ? 'order-step--reached' : undefined}
                                aria-current={index === currentStep ? 'step' : undefined}
                            >
                                <span className="order-step-dot" aria-hidden="true">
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
                    <dd>{shipping.firstName} {shipping.lastName}</dd>
                    <dt>Address</dt>
                    <dd>{orderAddress(shipping)}</dd>
                    <dt>Phone</dt>
                    <dd>{shipping.phone}</dd>
                    <dt>Email</dt>
                    <dd>{shipping.email}</dd>
                </dl>

                <h2>Payment Information</h2>
                <dl className="checkout-address">
                    <dt>Payment method</dt>
                    <dd>{order.paymentMethod}</dd>
                    <dt>Payment date</dt>
                    <dd>{formatOrderDate(order.placedAt)}</dd>
                </dl>
            </section>

            <aside className="checkout-panel checkout-panel--pink">
                <h2>Order Summary</h2>
                <p><strong>Order Number: {order.orderNumber}</strong></p>
                <p><strong>Items ({itemCount})</strong></p>
                <OrderItems items={items} />
                <OrderTotals totals={totals} />
            </aside>
        </div>
    );
}