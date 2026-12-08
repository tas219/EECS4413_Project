import { useState } from 'react';
import { Link } from 'react-router-dom';
import { getTotals, money, readCart, saveCart } from './CheckoutStorage';
import { Trash2 } from 'lucide-react';
import './Checkout.css';

export default function Cart() {
    const [items, setItems] = useState(readCart);
    const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
    const { subtotalCents } = getTotals(items);

    function changeQuantity(item, change) {
        const quantity = item.quantity + change;

        if (quantity > item.stock) return;

        const nextItems = items
            .map(current => current.id === item.id
                ? { ...current, quantity }
                : current)
            .filter(current => current.quantity > 0);

        setItems(saveCart(nextItems));
    }

    function removeItem(id) {
        const nextItems = items.filter(item => item.id !== id);
        setItems(saveCart(nextItems));
    }

    return (
        <div className="container checkout-layout">
            <div className="checkout-cart-column">
                <section className="checkout-panel checkout-panel--pink">
                    <h1>Your Cart</h1>

                    <div className="checkout-row checkout-rule">
                        <span>{itemCount} {itemCount === 1 ? 'Item' : 'Items'}</span>
                        {itemCount > 0 && (
                            <button type="button" onClick={() => setItems(saveCart([]))}>
                                Remove all
                            </button>
                        )}
                    </div>

                    {items.length === 0 && <p>Your cart is empty.</p>}

                    {items.map(item => (
                        <div className="checkout-item checkout-item--cart" key={item.id}>
                            <div className="checkout-image">
                                {item.imageUrl && <img src={item.imageUrl} alt="" />}
                            </div>

                            <div>
                                <strong>{item.brand}</strong>
                                <p>{item.name}</p>
                            </div>

                            <div className="checkout-item-end">
                                <strong>{money(item.unitPriceCents * item.quantity)}</strong>
                                <div className="checkout-quantity">
        <div className="checkout-quantity-group">
            <button
                type="button"
                aria-label={`Decrease ${item.name} quantity`}
                onClick={() => changeQuantity(item, -1)}
            >
                −
            </button>

            <span>{item.quantity}</span>

            <button
                type="button"
                aria-label={`Increase ${item.name} quantity`}
                disabled={item.quantity >= item.stock}
                onClick={() => changeQuantity(item, 1)}
            >
                +
            </button>
        </div>

        <button
            type="button"
            className="checkout-remove-item"
            aria-label={`Remove ${item.name} from cart`}
            title="Remove item"
            onClick={() => removeItem(item.id)}
        >
            <Trash2 size={16} aria-hidden="true" />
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
            <Link className="checkout-button" to={items.length ? '/checkout' : '/'}>
                {items.length ? 'Proceed to Checkout' : 'Continue Shopping'}
            </Link>
            <div className="checkout-row checkout-total">
                <strong>Subtotal</strong>
                <strong>{money(subtotalCents)}</strong>
            </div>
        </aside>
    </div>
);
}