import { Link, useParams } from 'react-router-dom';
import { money, readOrders } from '../Checkout/CheckoutStorage';
import { formatOrderDate, orderAddress, statusLabels } from './OrderDisplay';
import './Orders.css';

const filters = {
    'in-progress': {
        label: 'In Progress',
        statuses: ['placed', 'shipped']
    },
    completed: {
        label: 'Completed',
        statuses: ['delivered']
    },
    cancelled: {
        label: 'Cancelled',
        statuses: ['cancelled']
    }
};

export default function Orders() {
    const { filter = 'in-progress' } = useParams();
    const selected = Object.hasOwn(filters, filter) ? filters[filter] : null;

    if (!selected) {
        return (
            <section className="container orders-page">
                <h1>Order category unavailable</h1>
                <Link to="/orders/in-progress">View In Progress Orders</Link>
            </section>
        );
    }

    const orders = readOrders().filter(order =>
        selected.statuses.includes(order.status)
    );

    return (
        <section className="container orders-page orders-list">
            <h1>Orders &gt; {selected.label}</h1>
            <p className="orders-results">Results ({orders.length})</p>

            {orders.length === 0 && (
                <p>There are no orders in this category.</p>
            )}

            {orders.length > 0 && (
                <div className="orders-grid">
                    {orders.map(order => {
                        const itemCount = order.items.reduce(
                            (total, item) => total + item.quantity,
                            0
                        );

                        return (
                            <article className="order-card" key={order.orderNumber}>
                                <h2>
                                    Order Number:{' '}
                                    <Link
                                        to={`/orders/details/${encodeURIComponent(order.orderNumber)}`}
                                    >
                                        {order.orderNumber}
                                    </Link>
                                </h2>

                                <p><strong>Status:</strong> {statusLabels[order.status]}</p>
                                <p>Order date: {formatOrderDate(order.placedAt)}</p>
                                <p>Number of Items: {itemCount}</p>
                                <p>Shipping Address: {orderAddress(order.shipping)}</p>
                                <p>Order Amount: {money(order.totals.totalCents)}</p>
                            </article>
                        );
                    })}
                </div>
            )}
        </section>
    );
}