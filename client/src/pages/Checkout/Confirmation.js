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
                <p>No order to display in this tab.</p>
                <Link className="checkout-button checkout-button--inline" to="/">
                    Return to Shopping
                </Link>
            </section>
        );
    }

    const { shipping, items, totals } = order;
    const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

    return (
        <div className="container checkout-layout">
            <section className="checkout-panel checkout-thanks">
                <h1>Thank You For Your Order!</h1>
                <p>Order confirmation email: <strong>{shipping.email}</strong></p>

                <h3>Shipping address</h3>
                <dl className="checkout-address">
                    <dt>Name</dt>
                    <dd>{shipping.firstName} {shipping.lastName}</dd>

                    <dt>Address</dt>
                    <dd>
                        {shipping.address}, {shipping.city}, {shipping.province} {shipping.postalCode}
                    </dd>

                    <dt>Phone</dt>
                    <dd>{shipping.phone}</dd>

                    <dt>Email</dt>
                    <dd>{shipping.email}</dd>
                </dl>

                <Link className="checkout-button checkout-button--inline" to="/">
                    Return to Shopping
                </Link>
            </section>

            <div className="confirmation-summary-column">
                <aside className="checkout-panel checkout-panel--pink">
                    <h2>Order Summary</h2>
                    <p><strong>Order Number: {order.orderNumber}</strong></p>
                    <p><strong>Items ({itemCount})</strong></p>
                    <OrderItems items={items} />
                    <OrderTotals totals={totals} />
                </aside>

                <Link
                    className="checkout-button checkout-button--secondary checkout-button--inline order-navigation-button"
                    to="/orders/in-progress"
                >
                    View My Orders
                </Link>
            </div>
        </div>
    );
}