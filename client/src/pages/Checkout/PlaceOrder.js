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

// Constants

const provinces = [
    'AB', 'BC', 'MB', 'NB', 'NL', 'NS', 'NT',
    'NU', 'ON', 'PE', 'QC', 'SK', 'YT'
];

const addressKeys = [
    'address', 'city', 'province', 'postalCode', 'phone'
];

const approvedCardEnding = '1234';
const postalCodePattern = /^[A-Z]\d[A-Z] ?\d[A-Z]\d$/i;

// Validation

function validateAddress(address, type) {
    if (Object.values(address).some(value => value === '')) {
        return `Please complete all ${type} address fields.`;
    }

    if (!postalCodePattern.test(address.postalCode)) {
        return `Enter a valid ${type} postal code.`;
    }

    return '';
}

function validateCard(card_info) {
    if (!card_info.name) {
        return 'Please enter the cardholder name.';
    }

    if (!/^\d{16}$/.test(card_info.number)) {
        return 'Card number must contain exactly 16 digits.';
    }

    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(card_info.expiry)) {
        return 'Please enter a valid expiration date (MM/YY).';
    }

    const [month, year] = card_info.expiry.split('/').map(Number);
    const expiryDate = new Date(2000 + year, month, 1);

    if (expiryDate <= new Date()) {
        return 'Your card has expired.';
    }

    if (!/^\d{3}$/.test(card_info.cvv)) {
        return 'CVV must contain exactly 3 digits.';
    }

    return '';
}

// Input formatting

function formatDigits(event, maxLength) {
    event.target.value = event.target.value
        .replace(/\D/g, '')
        .slice(0, maxLength);
}

function formatExpiry(event) {
    const digits = event.target.value
        .replace(/\D/g, '')
        .slice(0, 4);

    event.target.value = digits.length > 2
        ? `${digits.slice(0, 2)}/${digits.slice(2)}`
        : digits;
}

// Address fields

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

// Card information fields

function CardFields({
    card_info = {},
    useDefaultPayment = false
}) {
    return (
        <>
            <label>
                Cardholder Name
                <input
                    name="cardholder_name"
                    type="text"
                    defaultValue={card_info.name ?? ''}
                    placeholder="Name on card"
                    autoComplete="off"
                    readOnly={useDefaultPayment}
                    required
                />
            </label>

            <label>
                Card Number
                <input
                    name="card_number"
                    type="text"
                    inputMode="numeric"
                    defaultValue={card_info.number ?? ''}
                    placeholder="1234567890121234"
                    maxLength={16}
                    autoComplete="off"
                    readOnly={useDefaultPayment}
                    onChange={event => formatDigits(event, 16)}
                    required
                />
            </label>

            <div className="checkout-form-row">
                <label>
                    Expiration Date
                    <input
                        name="card_expiry"
                        type="text"
                        inputMode="numeric"
                        defaultValue={card_info.expiry ?? ''}
                        placeholder="MM/YY"
                        maxLength={5}
                        autoComplete="off"
                        readOnly={useDefaultPayment}
                        onChange={formatExpiry}
                        required
                    />
                </label>

                <label>
                    CVV
                    <input
                        name="card_cvv"
                        type="password"
                        inputMode="numeric"
                        placeholder="123"
                        maxLength={3}
                        autoComplete="off"
                        onChange={event => formatDigits(event, 3)}
                        required
                    />
                </label>
            </div>
        </>
    );
}

// Checkout form

function CheckoutForm({ user }) {
    const navigate = useNavigate();

    const [items] = useState(readCart);
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    // Saved card information

    const savedCard = user.card_info ?? {};

    const hasSavedCard = Boolean(
        savedCard.name &&
        savedCard.number &&
        savedCard.expiry
    );

    const [useDefaultPayment, setUseDefaultPayment] =
        useState(hasSavedCard);

    // Billing address

    const [sameBillingAddress, setSameBillingAddress] = useState(
        () => !user.billingAddress ||
            addressKeys.every(
                key => user.billingAddress[key] ===
                    user.shippingAddress?.[key]
            )
    );

    const totals = getTotals(items);

    // Order submission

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

        // Read card information

        const card_info = {
            name: field('cardholder_name'),
            number: field('card_number'),
            expiry: field('card_expiry'),
            cvv: field('card_cvv')
        };

        // Validate checkout information

        const validationError =
            validateAddress(shippingAddress, 'shipping') ||
            validateAddress(billingAddress, 'billing') ||
            validateCard(card_info);

        if (validationError) {
            setError(validationError);
            return;
        }

        if (items.length === 0) {
            setError('Your cart is empty.');
            return;
        }

        // Check authentication

        const token = localStorage.getItem('gloriosaToken');

        if (!token) {
            setError('Please sign in before placing your order.');
            return;
        }

        // Card authorization

        const paymentMethodId =
            card_info.number.endsWith(approvedCardEnding)
                ? 'payment_approved'
                : 'payment_declined';

        // Prepare order information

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

            // Prepare order confirmation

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
                paymentMethod: 'Credit/Debit Card'
            };

            saveConfirmation(confirmation);
            saveCart([]);

            navigate('/confirmation', { replace: true });

        } catch (err) {
            const status = err.response?.status;
            const message = err.response?.data?.message;

            switch (status) {
                case 422:
                    setError(
                        'Credit Card Authorization Failed.'
                    );
                    break;

                case 409:
                    setError(
                        message ||
                        'Insufficient inventory. Please update your cart.'
                    );
                    break;

                case 401:
                    setError(
                        'Your session has expired. Please sign in again.'
                    );
                    break;

                default:
                    setError(
                        message ||
                        'Unable to confirm your order. Check your order history before trying again.'
                    );
            }

        } finally {
            setSubmitting(false);
        }
    }

    // Empty cart

    if (items.length === 0) {
        return (
            <section className="container checkout-panel">
                <h1>Place Order</h1>
                <p>Your cart is empty.</p>
                <Link to="/cart">Return to Cart</Link>
            </section>
        );
    }

    // Checkout layout

    return (
        <form
            className="container checkout-layout"
            onSubmit={placeOrder}
            autoComplete="off"
        >
            <section className="checkout-panel">
                <h1>Place Order</h1>

                {/* Shipping Address */}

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

                {/* Payment Method */}

                <fieldset
                    className="checkout-fields checkout-payment"
                    disabled={submitting}
                >
                    <legend>Payment Method</legend>

                    <div className="checkout-card-fields">

                        {/* Default Payment Method */}

                        {hasSavedCard && (
                            <label className="checkout-billing-check">
                                <input
                                    type="checkbox"
                                    checked={useDefaultPayment}
                                    onChange={event => {
                                        setUseDefaultPayment(
                                            event.target.checked
                                        );
                                        setError('');
                                    }}
                                />
                                Use default payment method
                            </label>
                        )}

                        {/* Card Information */}

                        <CardFields
                            key={
                                useDefaultPayment
                                    ? 'saved-card'
                                    : 'new-card'
                            }
                            card_info={
                                useDefaultPayment
                                    ? savedCard
                                    : {}
                            }
                            useDefaultPayment={useDefaultPayment}
                        />

                        {/* Billing Address Checkbox */}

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

                        {/* Billing Address */}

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

            {/* Order Summary */}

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

// Authentication

export default function PlaceOrder() {
    const { user, loading } = useAuth();

    if (loading) {
        return <p role="status">Checking sign-in status...</p>;
    }

    if (!user) {
        return <Navigate to="/cart" replace />;
    }

    return <CheckoutForm key={user.id} user={user} />;
}