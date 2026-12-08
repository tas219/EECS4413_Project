import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import { useAuth } from '../UserAccount/AuthContext';
import {
    getTotals,
    money,
    readCart,
    saveCart
} from './CheckoutStorage';
import { OrderTotals } from './OrderSummary';
import './Checkout.css';

export default function Cart() {
    const { user, loading } = useAuth();

    const [items, setItems] = useState(readCart);
    const [error, setError] = useState('');

    useEffect(() => {
        function refreshCart() {
            setItems(readCart());
        }

        window.addEventListener(
            'gloriosa:cart-changed',
            refreshCart
        );

        window.addEventListener(
            'storage',
            refreshCart
        );

        return () => {
            window.removeEventListener(
                'gloriosa:cart-changed',
                refreshCart
            );

            window.removeEventListener(
                'storage',
                refreshCart
            );
        };
    }, []);

    const itemCount = items.reduce(
        (sum, item) => sum + item.quantity,
        0
    );

    const totals = getTotals(items);

    const hasInvalidStock = items.some(
        item => item.quantity > item.stock
    );

    function changeQuantity(item, change) {
        setError('');

        const quantity = item.quantity + change;

        if (change > 0 && quantity > item.stock) {
            setError(
                `Only ${item.stock} units of ${item.name} are available.`
            );
            return;
        }

        const nextItems = items
            .map(current =>
                current.id === item.id
                    ? { ...current, quantity }
                    : current
            )
            .filter(current => current.quantity > 0);

        setItems(saveCart(nextItems));
    }

    function removeItem(id) {
        setError('');

        setItems(
            saveCart(
                items.filter(item => item.id !== id)
            )
        );
    }

    function removeAll() {
        setError('');
        setItems(saveCart([]));
    }

    return (
        <div className="container checkout-layout">

            <div className="checkout-cart-column">

                <section className="checkout-panel checkout-panel--pink">

                    <h1>Your Cart</h1>

                    <div className="checkout-row checkout-rule">

                        <span>
                            {itemCount}{' '}
                            {itemCount === 1 ? 'Item' : 'Items'}
                        </span>

                        {itemCount > 0 && (
                            <button
                                type="button"
                                onClick={removeAll}
                            >
                                Remove all
                            </button>
                        )}

                    </div>

                    {error && (
                        <p
                            className="checkout-error"
                            role="alert"
                        >
                            {error}
                        </p>
                    )}

                    {items.length === 0 && (
                        <p>Your cart is empty.</p>
                    )}

                    {items.map(item => (
                        <div
                            className="checkout-item checkout-item--cart"
                            key={item.id}
                        >

                            <div className="checkout-image">

                                {item.imageUrl && (
                                    <img
                                        src={item.imageUrl}
                                        alt={item.name}
                                    />
                                )}

                            </div>

                            <div>

                                <strong>{item.brand}</strong>

                                <p>
                                    <Link to={`/products/${item.id}`}>
                                        {item.name}
                                    </Link>
                                </p>

                                <p>
                                    {money(item.unitPriceCents)} each
                                </p>

                                <small>
                                    {item.stock} available
                                </small>

                                {item.quantity > item.stock && (
                                    <p
                                        className="checkout-error"
                                        role="alert"
                                    >
                                        Requested quantity exceeds inventory.
                                    </p>
                                )}

                            </div>

                            <div className="checkout-item-end">

                                <strong>
                                    {money(
                                        item.unitPriceCents *
                                        item.quantity
                                    )}
                                </strong>

                                <div className="checkout-quantity">

                                    <div className="checkout-quantity-group">

                                        <button
                                            type="button"
                                            aria-label={`Decrease ${item.name} quantity`}
                                            onClick={() =>
                                                changeQuantity(item, -1)
                                            }
                                        >
                                            −
                                        </button>

                                        <span>{item.quantity}</span>

                                        <button
                                            type="button"
                                            aria-label={`Increase ${item.name} quantity`}
                                            onClick={() =>
                                                changeQuantity(item, 1)
                                            }
                                        >
                                            +
                                        </button>

                                    </div>

                                    <button
                                        type="button"
                                        className="checkout-remove-item"
                                        aria-label={`Remove ${item.name} from cart`}
                                        title="Remove item"
                                        onClick={() =>
                                            removeItem(item.id)
                                        }
                                    >
                                        <Trash2
                                            size={16}
                                            aria-hidden="true"
                                        />
                                    </button>

                                </div>

                            </div>

                        </div>
                    ))}

                </section>

                {items.length > 0 && (
                    <Link
                        className="checkout-button checkout-button--secondary checkout-button--inline checkout-cart-more"
                        to="/"
                    >
                        Add more items
                    </Link>
                )}

            </div>

            <aside className="checkout-panel checkout-panel--card">

                <h2>Order Summary</h2>

                <OrderTotals totals={totals} />

                {items.length === 0 ? (

                    <Link
                        className="checkout-button"
                        to="/"
                    >
                        Continue Shopping
                    </Link>

                ) : hasInvalidStock ? (

                    <p
                        className="checkout-error"
                        role="alert"
                    >
                        Please reduce the quantities of items
                        that exceed available inventory before
                        checking out.
                    </p>

                ) : loading ? (

                    <p role="status">
                        Checking sign-in status...
                    </p>

                ) : user ? (

                    <Link
                        className="checkout-button"
                        to="/checkout"
                    >
                        Proceed to Checkout
                    </Link>

                ) : (

                    <>
                        <p>
                            Sign in or create an account to
                            complete your purchase.
                        </p>

                        <Link
                            className="checkout-button"
                            to="/login"
                            state={{ returnTo: '/checkout' }}
                        >
                            Sign In
                        </Link>

                        <Link
                            className="checkout-button checkout-button--secondary"
                            to="/signup"
                            state={{ returnTo: '/checkout' }}
                        >
                            Create an Account
                        </Link>
                    </>

                )}

            </aside>

        </div>
    );
}