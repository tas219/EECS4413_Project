import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../UserAccount/AuthContext';
import {
    getTotals,
    readCart,
    saveCart,
    saveConfirmation
} from './CheckoutStorage';
import { OrderItems, OrderTotals } from './OrderSummary';
import './Checkout.css';

const provinces = [
    'AB', 'BC', 'MB', 'NB', 'NL', 'NS', 'NT',
    'NU', 'ON', 'PE', 'QC', 'SK', 'YT'
];

const addressKeys = [
    'address',
    'city',
    'province',
    'postalCode',
    'phone'
];

function AddressFields({ prefix, address }) {
    return (
        <>
            <label>
                Street Address
                <input
                    name={`${prefix}-address`}
                    autoComplete={`${prefix} street-address`}
                    defaultValue={address?.address ?? ''}
                    required
                />
            </label>

            <div className="checkout-form-row">
                <label>
                    City
                    <input
                        name={`${prefix}-city`}
                        autoComplete={`${prefix} address-level2`}
                        defaultValue={address?.city ?? ''}
                        required
                    />
                </label>

                <label>
                    Province or Territory
                    <select
                        name={`${prefix}-province`}
                        autoComplete={`${prefix} address-level1`}
                        defaultValue={address?.province ?? ''}
                        required
                    >
                        <option value="" disabled>
                            Select
                        </option>

                        {provinces.map(province => (
                            <option
                                key={province}
                                value={province}
                            >
                                {province}
                            </option>
                        ))}
                    </select>
                </label>

                <label>
                    Postal Code
                    <input
                        name={`${prefix}-postalCode`}
                        autoComplete={`${prefix} postal-code`}
                        defaultValue={address?.postalCode ?? ''}
                        required
                    />
                </label>
            </div>

            <label>
                Phone Number
                <input
                    name={`${prefix}-phone`}
                    type="tel"
                    autoComplete={`${prefix} tel`}
                    defaultValue={address?.phone ?? ''}
                    required
                />
            </label>
        </>
    );
}

function CheckoutForm({ user }) {
    const navigate = useNavigate();

    const [items] = useState(readCart);
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const [sameBillingAddress, setSameBillingAddress] = useState(
        () =>
            !user.billingAddress ||
            addressKeys.every(
                key =>
                    user.billingAddress[key] ===
                    user.shippingAddress?.[key]
            )
    );

    const totals = getTotals(items);

    async function placeOrder(event) {
        event.preventDefault();

        if (submitting) return;

        setError('');

        const form = new FormData(event.currentTarget);

        const field = name =>
            String(form.get(name) ?? '').trim();

        const readAddress = prefix =>
            Object.fromEntries(
                addressKeys.map(key => [
                    key,
                    field(`${prefix}-${key}`)
                ])
            );

        const shippingAddress = readAddress('shipping');

        const billingAddress = sameBillingAddress
            ? { ...shippingAddress }
            : readAddress('billing');

        if (
            Object.values(shippingAddress).some(
                value => value === ''
            )
        ) {
            setError(
                'Please complete all shipping address fields.'
            );
            return;
        }

        if (
            Object.values(billingAddress).some(
                value => value === ''
            )
        ) {
            setError(
                'Please complete all billing address fields.'
            );
            return;
        }

        const postalCodePattern =
            /^[A-Z]\d[A-Z] ?\d[A-Z]\d$/i;

        if (
            !postalCodePattern.test(shippingAddress.postalCode) ||
            !postalCodePattern.test(billingAddress.postalCode)
        ) {
            setError(
                'Enter valid Canadian postal codes for shipping and billing.'
            );
            return;
        }

        if (items.length === 0) {
            setError('Your cart is empty.');
            return;
        }

        const token = localStorage.getItem('gloriosaToken');

        if (!token) {
            setError(
                'Please sign in before placing your order.'
            );
            return;
        }

        const paymentMethodId = field('paymentMethodId');

        const orderData = {
            items: items.map(item => ({
                productId: String(item.id),
                quantity: Number(item.quantity)
            })),

            shippingAddress,
            billingAddress,
            paymentMethodId
        };

        setSubmitting(true);

        try {
            const response = await axios.post(
                '/api/orders',
                orderData,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const order = response.data.order;

            // Convert the backend order into the format
            // expected by the existing confirmation page.
            const confirmation = {
                ...order,

                shipping: {
                    ...order.shippingAddress,
                    firstName: order.customer.firstName,
                    lastName: order.customer.lastName,
                    email: order.customer.email
                },

                items: order.items.map(item => ({
                    ...item,
                    id: item.productId
                })),

                billingAddress: order.billingAddress,
                totals: order.totals,
                placedAt: order.createdAt,
                paymentMethod: 'Demo Credit/Debit Card'
            };

            // Keep the confirmed order available for
            // the existing confirmation page.
            saveConfirmation(confirmation);

            // Clear the cart only after a successful order.
            saveCart([]);

            navigate('/confirmation', {
                replace: true
            });

        } catch (err) {
            const status = err.response?.status;
            const message = err.response?.data?.message;

            if (status === 422) {
                setError(
                    'Credit Card Authorization Failed.'
                );
            } else if (status === 409) {
                setError(
                    message ||
                    'Insufficient inventory. Please update your cart.'
                );
            } else if (status === 401) {
                setError(
                    'Your session has expired. Please sign in again.'
                );
            } else {
                setError(
                    message ||
                    'Unable to confirm your order. Check your order history before trying again.'
                );
            }
        } finally {
            setSubmitting(false);
        }
    }

    if (items.length === 0) {
        return (
            <section className="container checkout-panel">
                <h1>Place Order</h1>

                <p>Your cart is empty.</p>

                <Link to="/cart">
                    Return to Cart
                </Link>
            </section>
        );
    }

    return (
        <form
            className="container checkout-layout"
            onSubmit={placeOrder}
        >
            <section className="checkout-panel">
                <h1>Place Order</h1>

                <fieldset
                    className="checkout-fields"
                    disabled={submitting}
                >
                    <legend>Shipping Address</legend>

                    <div className="checkout-fields--pink">
                        <div className="checkout-form-row">
                            <label>
                                First Name
                                <input
                                    name="firstName"
                                    autoComplete="given-name"
                                    value={user.firstName ?? ''}
                                    readOnly
                                />
                            </label>

                            <label>
                                Last Name
                                <input
                                    name="lastName"
                                    autoComplete="family-name"
                                    value={user.lastName ?? ''}
                                    readOnly
                                />
                            </label>
                        </div>

                        <AddressFields
                            prefix="shipping"
                            address={user.shippingAddress}
                        />

                        <label>
                            Email
                            <input
                                name="email"
                                type="email"
                                autoComplete="email"
                                value={user.email ?? ''}
                                readOnly
                            />
                        </label>
                    </div>
                </fieldset>

                <fieldset
                    className="checkout-fields checkout-payment"
                    disabled={submitting}
                >
                    <legend>Payment Method</legend>

                    <div className="checkout-card-fields">
                        <label>
                            Demo Credit/Debit Card

                            <select
                                name="paymentMethodId"
                                defaultValue={
                                    user.paymentMethodId === 'demo_declined'
                                        ? 'demo_declined'
                                        : 'demo_approved'
                                }
                                required
                            >
                                <option value="demo_approved">
                                    Test card ending in 4242
                                </option>

                                <option value="demo_declined">
                                    Test card that declines
                                </option>
                            </select>
                        </label>

                        <label className="checkout-billing-check">
                            <input
                                type="checkbox"
                                checked={sameBillingAddress}
                                onChange={event =>
                                    setSameBillingAddress(
                                        event.target.checked
                                    )
                                }
                            />

                            Billing address is the same as shipping address
                        </label>

                        <fieldset
                            className="checkout-billing-address"
                            hidden={sameBillingAddress}
                            disabled={sameBillingAddress}
                        >
                            <legend>Billing Address</legend>

                            <AddressFields
                                prefix="billing"
                                address={user.billingAddress}
                            />
                        </fieldset>
                    </div>
                </fieldset>
            </section>

            <aside className="checkout-panel">
                <h2>Order Summary</h2>

                <OrderTotals totals={totals} />

                {error && (
                    <p
                        className="checkout-error"
                        role="alert"
                    >
                        {error}
                    </p>
                )}

                <button
                    type="submit"
                    className="checkout-button"
                    disabled={submitting}
                >
                    {submitting
                        ? 'Processing Order...'
                        : 'Confirm Order'}
                </button>

                <details
                    className="checkout-details"
                    open
                >
                    <summary>
                        Order Information
                    </summary>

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

export default function PlaceOrder() {
    const { user, loading } = useAuth();

    if (loading) {
        return (
            <p role="status">
                Checking sign-in status...
            </p>
        );
    }

    if (!user) {
        return <Navigate to="/cart" replace />;
    }

    return (
        <CheckoutForm
            key={user.id}
            user={user}
        />
    );
}