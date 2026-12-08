import { money } from './CheckoutStorage';

export function OrderItems({ items }) {
    return items.map(item => (
        <div className="checkout-item" key={item.id}>
            <div className="checkout-image">
                {item.imageUrl && <img src={item.imageUrl} alt="" />}
            </div>
            <div>
                <strong>{item.brand}</strong>
                <p>{item.name}</p>
            </div>
            <div className="checkout-item-end">
                <strong>{money(item.unitPriceCents * item.quantity)}</strong>
                <p>Qty: {item.quantity}</p>
            </div>
        </div>
    ));
}

export function OrderTotals({ totals }) {
    return (
        <>
            <div className="checkout-row">
                <span>Subtotal</span>
                <span>{money(totals.subtotalCents)}</span>
            </div>
            <div className="checkout-row">
                <span>Shipping</span>
                <span>{totals.shippingCents ? money(totals.shippingCents) : 'FREE'}</span>
            </div>
            <div className="checkout-row">
                <span>Tax</span>
                <span>{money(totals.taxCents)}</span>
            </div>
            <div className="checkout-row checkout-total">
                <strong>TOTAL</strong>
                <strong>{money(totals.totalCents)}</strong>
            </div>
        </>
    );
}