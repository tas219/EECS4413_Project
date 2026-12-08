import { Link } from 'react-router-dom';
import { readConfirmation } from './CheckoutStorage';
import { OrderItems, OrderTotals } from './OrderSummary';
import './Checkout.css';

export default function Confirmation() {
    const order = readConfirmation();

    if (!order) {
        return (
            <section className="container checkout-panel">
                <h1>Order Confirmation</h1>

                <p>No order confirmation available.</p>

                <Link
                    className="checkout-button checkout-button--inline"
                    to="/orders/all"
                >
                    View My Orders
                </Link>

                <Link
                    className="checkout-button checkout-button--secondary checkout-button--inline"
                    to="/"
                >
                    Return to Shopping
                </Link>
            </section>
        );
    }

    const shipping = {
        ...order.shippingAddress,
        ...order.customer,
        ...order.shipping
    };

    const items = (order.items ?? []).map(item => ({
        ...item,
        id: item.id ?? item.productId
    }));

    const totals = order.totals;

    const itemCount = items.reduce(
        (sum, item) => sum + item.quantity,
        0
    );

    return (
        <div className="container checkout-layout">

            <section className="checkout-panel checkout-thanks">

                <h1>Thank You For Your Order!</h1>

                <p>Your order has been successfully placed.</p>

                <p>
                    Payment Status: <strong>Approved</strong>
                </p>

                <p>
                    Order Number: <strong>{order.orderNumber}</strong>
                </p>

                <h3>Shipping address</h3>

                <dl className="checkout-address">

                    <dt>Name</dt>

                    <dd>
                        {shipping.firstName} {shipping.lastName}
                    </dd>

                    <dt>Address</dt>

                    <dd>
                        {shipping.address}, {shipping.city},{' '}
                        {shipping.province} {shipping.postalCode}
                    </dd>

                    <dt>Phone</dt>

                    <dd>{shipping.phone}</dd>

                    <dt>Email</dt>

                    <dd>{shipping.email}</dd>

                </dl>

                <Link
                    className="checkout-button checkout-button--inline"
                    to="/"
                >
                    Return to Shopping
                </Link>

            </section>

            <div className="confirmation-summary-column">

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

                <Link
                    className="checkout-button checkout-button--secondary checkout-button--inline order-navigation-button"
                    to={`/orders/details/${encodeURIComponent(
                        order.orderNumber
                    )}`}
                >
                    View Order Details
                </Link>

                <Link
                    className="checkout-button checkout-button--secondary checkout-button--inline order-navigation-button"
                    to="/orders/all"
                >
                    View My Orders
                </Link>

            </div>

        </div>
    );
}