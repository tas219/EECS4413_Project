import { useState } from 'react';
import axios from 'axios';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import './auth.css';

const provinces = [
    'AB', 'BC', 'MB', 'NB', 'NL', 'NS', 'NT',
    'NU', 'ON', 'PE', 'QC', 'SK', 'YT'
];

function AddressFields({ prefix, title }) {
    return (
        <fieldset>
            <legend>{title}</legend>

            <label htmlFor={`${prefix}-address`}>
                Street Address
            </label>

            <input
                id={`${prefix}-address`}
                name={`${prefix}-address`}
                autoComplete={`${prefix} street-address`}
                required
            />

            <label htmlFor={`${prefix}-city`}>
                City
            </label>

            <input
                id={`${prefix}-city`}
                name={`${prefix}-city`}
                autoComplete={`${prefix} address-level2`}
                required
            />

            <label htmlFor={`${prefix}-province`}>
                Province or Territory
            </label>

            <select
                id={`${prefix}-province`}
                name={`${prefix}-province`}
                autoComplete={`${prefix} address-level1`}
                defaultValue=""
                required
            >
                <option value="" disabled>
                    Select a province or territory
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

            <label htmlFor={`${prefix}-postalCode`}>
                Postal Code
            </label>

            <input
                id={`${prefix}-postalCode`}
                name={`${prefix}-postalCode`}
                autoComplete={`${prefix} postal-code`}
                placeholder="A1A 1A1"
                required
            />

            <label htmlFor={`${prefix}-phone`}>
                Phone Number
            </label>

            <input
                id={`${prefix}-phone`}
                name={`${prefix}-phone`}
                type="tel"
                autoComplete={`${prefix} tel`}
                required
            />
        </fieldset>
    );
}

function readAddress(form, prefix) {
    const field = key =>
        String(
            form.get(`${prefix}-${key}`) ?? ''
        ).trim();

    return {
        address: field('address'),
        city: field('city'),
        province: field('province'),
        postalCode: field('postalCode').toUpperCase(),
        phone: field('phone')
    };
}

function isValidAddress(address) {
    return (
        Object.values(address).every(
            value => value.length > 0
        ) &&
        provinces.includes(address.province) &&
        /^[A-Z]\d[A-Z] ?\d[A-Z]\d$/i.test(
            address.postalCode
        )
    );
}

function Signup() {
    const [sameBillingAddress, setSameBillingAddress] =
        useState(true);

    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);

    // Password visibility
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] =
        useState(false);

    const navigate = useNavigate();
    const { state } = useLocation();

    const loginState = state?.returnTo === '/checkout'
        ? { returnTo: '/checkout' }
        : {};

    async function handleSignup(event) {
        event.preventDefault();

        if (busy) return;

        setError('');

        const form = new FormData(event.currentTarget);

        const firstName = String(
            form.get('firstName') ?? ''
        ).trim();

        const lastName = String(
            form.get('lastName') ?? ''
        ).trim();

        const email = String(
            form.get('email') ?? ''
        ).trim().toLowerCase();

        const password = String(
            form.get('password') ?? ''
        );

        const confirmPassword = String(
            form.get('confirmPassword') ?? ''
        );

        const paymentMethodId = String(
            form.get('paymentMethodId') ?? ''
        );

        const shippingAddress = readAddress(
            form,
            'shipping'
        );

        const billingAddress = sameBillingAddress
            ? { ...shippingAddress }
            : readAddress(form, 'billing');

        if (!firstName || !lastName || !email) {
            setError(
                'Please complete your personal information.'
            );
            return;
        }

        if (
            password.length < 8 ||
            !password.trim() ||
            new TextEncoder().encode(password).length > 72
        ) {
            setError(
                'Password must be at least 8 characters and at most 72 bytes.'
            );
            return;
        }

        if (password !== confirmPassword) {
            setError('Passwords do not match.');
            return;
        }

        if (!isValidAddress(shippingAddress)) {
            setError(
                'Please enter a complete and valid shipping address.'
            );
            return;
        }

        if (!isValidAddress(billingAddress)) {
            setError(
                'Please enter a complete and valid billing address.'
            );
            return;
        }

        if (
            !['payment_approved', 'payment_declined'].includes(
                paymentMethodId
            )
        ) {
            setError(
                'Please select a valid payment method.'
            );
            return;
        }

        setBusy(true);

        try {
            await axios.post('/api/auth/signup', {
                firstName,
                lastName,
                email,
                password,
                shippingAddress,
                billingAddress,
                paymentMethodId
            });

            navigate('/login', {
                replace: true,
                state: {
                    ...loginState,
                    registered: true
                }
            });

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to create account. Please try again.'
            );

        } finally {
            setBusy(false);
        }
    }

    return (
        <div className="auth-page">

            <div className="auth-card signup-card">

                <h2>Create an Account</h2>

                <form onSubmit={handleSignup}>

                    <label htmlFor="firstName">
                        First Name
                    </label>

                    <input
                        id="firstName"
                        name="firstName"
                        autoComplete="given-name"
                        required
                    />

                    <label htmlFor="lastName">
                        Last Name
                    </label>

                    <input
                        id="lastName"
                        name="lastName"
                        autoComplete="family-name"
                        required
                    />

                    <label htmlFor="email">
                        Email
                    </label>

                    <input
                        id="email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        required
                    />

                    {/* Password */}
                    <label htmlFor="password">
                        Password
                    </label>

                    <div className="password-wrapper">
                        <input
                            id="password"
                            name="password"
                            type={
                                showPassword
                                    ? 'text'
                                    : 'password'
                            }
                            autoComplete="new-password"
                            minLength={8}
                            required
                        />

                        <button
                            type="button"
                            className="password-toggle"
                            onClick={() =>
                                setShowPassword(!showPassword)
                            }
                            aria-label={
                                showPassword
                                    ? 'Hide password'
                                    : 'Show password'
                            }
                        >
                            {showPassword ? 'Hide' : 'Show'}
                        </button>
                    </div>

                    {/* Confirm Password */}
                    <label htmlFor="confirmPassword">
                        Confirm Password
                    </label>

                    <div className="password-wrapper">
                        <input
                            id="confirmPassword"
                            name="confirmPassword"
                            type={
                                showConfirmPassword
                                    ? 'text'
                                    : 'password'
                            }
                            autoComplete="new-password"
                            minLength={8}
                            required
                        />

                        <button
                            type="button"
                            className="password-toggle"
                            onClick={() =>
                                setShowConfirmPassword(
                                    !showConfirmPassword
                                )
                            }
                            aria-label={
                                showConfirmPassword
                                    ? 'Hide confirmation password'
                                    : 'Show confirmation password'
                            }
                        >
                            {showConfirmPassword ? 'Hide' : 'Show'}
                        </button>
                    </div>

                    <AddressFields
                        prefix="shipping"
                        title="Default Shipping Address"
                    />

                    <label>
                        <input
                            type="checkbox"
                            checked={sameBillingAddress}
                            onChange={event =>
                                setSameBillingAddress(
                                    event.target.checked
                                )
                            }
                        />

                        Use the shipping address for billing
                    </label>

                    {!sameBillingAddress && (
                        <AddressFields
                            prefix="billing"
                            title="Default Billing Address"
                        />
                    )}

                    <fieldset>

                        <legend>
                            Default Payment Method
                        </legend>

                        <label htmlFor="paymentMethodId">
                            Credit Card
                        </label>

                        <select
                            id="paymentMethodId"
                            name="paymentMethodId"
                            defaultValue="payment_approved"
                            required
                        >
                            <option value="payment_approved">
                                Test Card ending in 4242
                            </option>

                            <option value="payment_declined">
                                Test Card — Authorization Declined
                            </option>
                        </select>

                        <p>
                            Payments are simulated.
                            No real credit card information
                            is required.
                        </p>

                    </fieldset>

                    {error && (
                        <p
                            style={{ color: 'red' }}
                            role="alert"
                        >
                            {error}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={busy}
                    >
                        {busy
                            ? 'Creating Account...'
                            : 'Sign Up'}
                    </button>

                    <p className="signup-footer">
                        Already have an account?{' '}

                        <Link
                            to="/login"
                            state={loginState}
                        >
                            Sign In
                        </Link>
                    </p>

                </form>

            </div>

        </div>
    );
}

export default Signup;