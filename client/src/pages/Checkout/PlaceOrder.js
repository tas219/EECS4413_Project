import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getTotals, readCart, saveCart, saveConfirmation } from './CheckoutStorage';
import { OrderItems, OrderTotals } from './OrderSummary';
import './Checkout.css';

const provinces = ['AB', 'BC', 'MB', 'NB', 'NL', 'NS', 'NT', 'NU', 'ON', 'PE', 'QC', 'SK', 'YT'];

export default function PlaceOrder() {
    const [items] = useState(readCart);
    const [error, setError] = useState('');
    const navigate = useNavigate();
    const totals = getTotals(items);
    const [sameBillingAddress, setSameBillingAddress] = useState(true);

    function placeOrder(event) {
        event.preventDefault();
        setError('');

        const form = new FormData(event.currentTarget);

        if (form.get('paymentMethodId') === 'demo_declined') {
            setError('Credit Card Authorization Failed.');
            return;
        }

        const shipping = {
            firstName: form.get('firstName').trim(),
            lastName: form.get('lastName').trim(),
            address: form.get('address').trim(),
            city: form.get('city').trim(),
            province: form.get('province'),
            postalCode: form.get('postalCode').trim(),
            phone: form.get('phone').trim(),
            email: form.get('email').trim()
        };

        if (Object.values(shipping).some(value => value === '')) {
            setError('Please complete all shipping and contact fields.');
            return;
        }

        const billingAddress = sameBillingAddress
    ? {
        address: shipping.address,
        city: shipping.city,
        province: shipping.province,
        postalCode: shipping.postalCode
    }
    : {
        address: form.get('billingAddress').trim(),
        city: form.get('billingCity').trim(),
        province: form.get('billingProvince'),
        postalCode: form.get('billingPostalCode').trim()
    };

        saveConfirmation({
            orderNumber: `GL-${crypto.randomUUID().replace(/-/g, '').slice(0, 12).toUpperCase()}`,
            items,
            shipping,
            totals
        });

        saveCart([]);
        navigate('/confirmation', { replace: true });
    }

    if (items.length === 0) {
        return (
            <section className="container checkout-panel">
                <h1>Place Order</h1>
                <p>Your cart is empty.</p>
                <Link to="/cart">Return to Cart</Link>
            </section>
        );
    }

    return (
        <form className="container checkout-layout" onSubmit={placeOrder}>
            <section className="checkout-panel">
                <h1>Place Order</h1>

                <fieldset className="checkout-fields">
            <legend>Shipping Address</legend>

            <div className="checkout-fields--pink">
                <div className="checkout-form-row">
                    <label>
                        First Name:
                        <input name="firstName" autoComplete="given-name" required />
                    </label>
                    <label>
                        Last Name:
                        <input name="lastName" autoComplete="family-name" required />
                    </label>
                    </div>

                    <label>
                        Address:
                        <input name="address" autoComplete="street-address" required />
                    </label>

                    <div className="checkout-form-row">
                        <label>
                            City:
                            <input name="city" autoComplete="address-level2" required />
                        </label>
                        <label>
                            Province:
                            <select name="province" autoComplete="address-level1" defaultValue="" required>
                                <option value="" disabled>Select</option>
                                {provinces.map(province => (
                                    <option key={province}>{province}</option>
                                ))}
                            </select>
                        </label>
                        <label>
                            Postal Code:
                            <input name="postalCode" autoComplete="postal-code" required />
                        </label>
                    </div>
                    <div className="checkout-form-row">
                        <label>
                            Phone Number:
                            <input name="phone" type="tel" autoComplete="tel" required />
                        </label>
                        <label>
                            Email:
                            <input name="email" type="email" autoComplete="email" required />
                        </label>
                    </div>
                </div>
            </fieldset>
                <fieldset className="checkout-fields checkout-payment">
                    <legend>Payment Method</legend>

                    <label className="checkout-radio">
                        <input type="radio" name="paymentType" value="card" defaultChecked />
                        Credit/Debit Card
                    </label>

                    <div className="checkout-card-fields">
                        <div className="checkout-form-row">
                            <label>
        Name on card:
        <input
            name="cardholderName"
            type="text"
            placeholder="Full Name"
            required
        />
    </label>

    <label>
        Card Number:
        <input
            name="cardNumber"
            type="text"
            inputMode="numeric"
            placeholder="**** **** **** 7890"
            maxLength={19}
            required
        />
    </label>
</div>

<div className="checkout-form-row">
    <label>
        Expiry date:
        <input
            name="cardExpiry"
            type="text"
            inputMode="numeric"
            placeholder="MM/YY"
            pattern="(0[1-9]|1[0-2])/[0-9]{2}"
            title="Enter the expiry date as MM/YY"
            maxLength={5}
            required
        />
    </label>

    <label>
        Security code (CVV):
        <input
            name="cardCvv"
            type="password"
            inputMode="numeric"
            placeholder="***"
            pattern="[0-9]{3,4}"
            maxLength={4}
            required
        />
    </label>
</div>
    <label className="checkout-billing-check">
    <input
        type="checkbox"
        checked={sameBillingAddress}
        onChange={event => setSameBillingAddress(event.target.checked)}
    />
    Billing address is the same as shipping address
</label>

{!sameBillingAddress && (
    <div className="checkout-billing-address">
        <label>
            Billing Address:
            <input name="billingAddress" autoComplete="billing street-address" required />
        </label>

        <div className="checkout-form-row">
            <label>
                City:
                <input name="billingCity" autoComplete="billing address-level2" required />
            </label>

            <label>
                Province:
                <select
                    name="billingProvince"
                    autoComplete="billing address-level1"
                    defaultValue=""
                    required
                >
                    <option value="" disabled>Select</option>
                    {provinces.map(province => (
                        <option key={province}>{province}</option>
                    ))}
                </select>
            </label>

            <label>
                Postal Code:
                <input name="billingPostalCode" autoComplete="billing postal-code" required />
            </label>
        </div>
    </div>
)}
                    </div>

                    <label className="checkout-radio">
                        <input type="radio" name="paymentType" value="paypal" disabled />
                        PayPal
                    </label>
                </fieldset>
            </section>

            <aside className="checkout-panel">
                <h2>Order Summary</h2>
                <OrderTotals totals={totals} />
                {error && <p className="checkout-error" role="alert">{error}</p>}
                <button type="submit" className="checkout-button">Place an Order</button>

                <details className="checkout-details" open>
                    <summary>Order Information</summary>
                    <OrderItems items={items} />
                </details>
                <Link
                    to="/cart"
                    className="checkout-button checkout-button--secondary checkout-button--inline order-navigation-button"
                >
                    Back to Cart
                </Link>
            </aside>
        </form>
    );
}