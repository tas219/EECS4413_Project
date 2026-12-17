
import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { CircleUserRound } from "lucide-react";
import axios from "axios";
import { useAuth } from "./AuthContext";
import "./auth.css";

// Constants

const provinces = [
    "AB", "BC", "MB", "NB", "NL", "NS", "NT",
    "NU", "ON", "PE", "QC", "SK", "YT"
];

const approvedCardEnding = "1234";
const postalCodePattern = /^[A-Z]\d[A-Z] ?\d[A-Z]\d$/i;

const addressFields = [
    {
        key: "address",
        label: "Street Address",
        autoComplete: "street-address"
    },
    {
        key: "city",
        label: "City",
        autoComplete: "address-level2"
    },
    {
        key: "province",
        label: "Province or Territory",
        autoComplete: "address-level1"
    },
    {
        key: "postalCode",
        label: "Postal Code",
        autoComplete: "postal-code"
    },
    {
        key: "phone",
        label: "Phone Number",
        autoComplete: "tel",
        type: "tel"
    }
];

// Input formatting

function formatDigits(event, maxLength) {
    event.target.value = event.target.value
        .replace(/\D/g, "")
        .slice(0, maxLength);
}

function formatExpiry(event) {
    const digits = event.target.value
        .replace(/\D/g, "")
        .slice(0, 4);

    event.target.value = digits.length > 2
        ? `${digits.slice(0, 2)}/${digits.slice(2)}`
        : digits;
}

// Card validation

export function validateCard(card_info) {
    if (!card_info.name) {
        return "Please enter the cardholder name.";
    }

    if (!/^\d{16}$/.test(card_info.number)) {
        return "Card number must contain exactly 16 digits.";
    }

    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(card_info.expiry)) {
        return "Please enter a valid expiration date (MM/YY).";
    }

    const [month, year] = card_info.expiry
        .split("/")
        .map(Number);

    const expiryDate = new Date(2000 + year, month, 1);

    if (expiryDate <= new Date()) {
        return "Your card has expired.";
    }

    if (!/^\d{3}$/.test(card_info.cvv)) {
        return "CVV must contain exactly 3 digits.";
    }

    return "";
}

// Address validation

function validateAddress(address, prefix) {
    if (Object.values(address).some(value => value === "")) {
        return `Please complete all fields for your ${prefix} address.`;
    }

    if (!provinces.includes(address.province)) {
        return `Please select a valid ${prefix} province.`;
    }

    if (!postalCodePattern.test(address.postalCode)) {
        return `Please enter a valid ${prefix} postal code.`;
    }

    return "";
}

function readAddress(form, prefix) {
    return Object.fromEntries(
        addressFields.map(({ key }) => [
            key,
            String(form.get(`${prefix}-${key}`) ?? "").trim()
        ])
    );
}

// Address fields

function AddressFields({ prefix, title, address }) {
    return (
        <fieldset>
            <legend>{title}</legend>

            {addressFields.map(
                ({ key, label, autoComplete, type }) => {
                    const id = `${prefix}-${key}`;

                    return (
                        <div key={key}>
                            <label htmlFor={id}>
                                {label}
                            </label>

                            {key === "province" ? (
                                <select
                                    id={id}
                                    name={id}
                                    autoComplete={`${prefix} ${autoComplete}`}
                                    defaultValue={address?.[key] ?? ""}
                                    required
                                >
                                    <option value="">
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
                            ) : (
                                <input
                                    id={id}
                                    name={id}
                                    type={type ?? "text"}
                                    autoComplete={`${prefix} ${autoComplete}`}
                                    defaultValue={address?.[key] ?? ""}
                                    required
                                />
                            )}
                        </div>
                    );
                }
            )}
        </fieldset>
    );
}

// Card information fields

export function CardFields({ user = {} }) {
    const card_info = user.card_info ?? {};

    return (
        <fieldset>
            <legend>Default Payment Method</legend>

            <label htmlFor="cardholder_name">
                Cardholder Name
            </label>

            <input
                id="cardholder_name"
                name="cardholder_name"
                type="text"
                defaultValue={card_info.name ?? ""}
                placeholder="Name on card"
                autoComplete="off"
            />

            <label htmlFor="card_number">
                Card Number
            </label>

            <input
                id="card_number"
                name="card_number"
                type="text"
                inputMode="numeric"
                defaultValue={card_info.number ?? ""}
                placeholder="1234567890121234"
                maxLength={16}
                autoComplete="off"
                onChange={event => formatDigits(event, 16)}
            />

            <label htmlFor="card_expiry">
                Expiration Date
            </label>

            <input
                id="card_expiry"
                name="card_expiry"
                type="text"
                inputMode="numeric"
                defaultValue={card_info.expiry ?? ""}
                placeholder="MM/YY"
                maxLength={5}
                autoComplete="off"
                onChange={formatExpiry}
            />

            <label htmlFor="card_cvv">
                CVV
            </label>

            <input
                id="card_cvv"
                name="card_cvv"
                type="password"
                inputMode="numeric"
                placeholder="123"
                maxLength={3}
                autoComplete="off"
                onChange={event => formatDigits(event, 3)}
            />
        </fieldset>
    );
}

// Account form

function AccountForm({ user }) {
    const { setUser, logout } = useAuth();
    const navigate = useNavigate();

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [busy, setBusy] = useState(false);
    const [formVersion, setFormVersion] = useState(0);

    // Update account

    async function handleUpdate(event) {
        event.preventDefault();

        if (busy) return;

        setError("");
        setSuccess("");

        const form = new FormData(event.currentTarget);

        const field = name =>
            String(form.get(name) ?? "").trim();

        // Read card information

        const card_info = {
            name: field("cardholder_name"),
            number: field("card_number"),
            expiry: field("card_expiry"),
            cvv: field("card_cvv")
        };

        const savedCard = user.card_info ?? {};

        // Check whether card information has changed

        const hasCardInfo =
            card_info.name !== (savedCard.name ?? "") ||
            card_info.number !== (savedCard.number ?? "") ||
            card_info.expiry !== (savedCard.expiry ?? "") ||
            Boolean(card_info.cvv);

        // Validate updated card information

        if (hasCardInfo) {
            const cardError = validateCard(card_info);

            if (cardError) {
                setError(cardError);
                return;
            }
        }

        // Determine payment method

        const paymentMethodId = hasCardInfo
            ? (
                card_info.number.endsWith(approvedCardEnding)
                    ? "payment_approved"
                    : "payment_declined"
            )
            : (user.paymentMethodId ?? "payment_approved");

        // Prepare account information

        const profile = {
            firstName: field("firstName"),
            lastName: field("lastName"),
            email: field("email").toLowerCase(),
            shippingAddress: readAddress(form, "shipping"),
            billingAddress: readAddress(form, "billing"),
            paymentMethodId
        };

        // Include updated card information

        if (hasCardInfo) {
            profile.card_info = {
                name: card_info.name,
                number: card_info.number,
                expiry: card_info.expiry
            };
        }

        // Validate personal information

        if (
            !profile.firstName ||
            !profile.lastName ||
            !profile.email
        ) {
            setError(
                "First name, last name and email are required."
            );
            return;
        }

        // Validate shipping and billing addresses

        const addressError =
            validateAddress(profile.shippingAddress, "shipping") ||
            validateAddress(profile.billingAddress, "billing");

        if (addressError) {
            setError(addressError);
            return;
        }

        // Validate payment method

        if (
            !["payment_approved", "payment_declined"].includes(
                profile.paymentMethodId
            )
        ) {
            setError("Please select a valid payment method.");
            return;
        }

        // Check authentication

        const token = localStorage.getItem("gloriosaToken");

        if (!token) {
            logout();
            navigate("/login", { replace: true });
            return;
        }

        setBusy(true);

        try {
            // Save account information

            const response = await axios.put(
                "/api/auth/me",
                profile,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const updatedUser = response.data.user;

            // Update the authenticated user

            setUser(updatedUser);

            // Refresh form with saved information

            setFormVersion(version => version + 1);

            // Confirm card information was saved

            const cardInfoSaved =
                !hasCardInfo ||
                (
                    updatedUser.card_info?.name === card_info.name &&
                    updatedUser.card_info?.number === card_info.number &&
                    updatedUser.card_info?.expiry === card_info.expiry
                );

            if (
                !cardInfoSaved ||
                updatedUser.paymentMethodId !== profile.paymentMethodId
            ) {
                setError(
                    "Profile updated, but the card information was not saved."
                );
            } else {
                setSuccess("Account updated successfully.");
            }

        } catch (err) {
            if (err.response?.status === 401) {
                logout();
                navigate("/login", { replace: true });
                return;
            }

            setError(
                err.response?.data?.message ||
                "Unable to update account. Please try again."
            );

        } finally {
            setBusy(false);
        }
    }

    // Sign out

    function handleLogout() {
        logout();
        navigate("/", { replace: true });
    }

    // Account layout

    return (
        <div className="auth-page">
            <div className="auth-card signup-card">

                <CircleUserRound
                    size={48}
                    aria-hidden="true"
                />

                <h2>My Account</h2>

                <p>Welcome, {user.firstName}!</p>

                <form
                    key={formVersion}
                    onSubmit={handleUpdate}
                    autoComplete="off"
                >

                    {/* Personal Information */}

                    <fieldset>
                        <legend>Personal Information</legend>

                        <label htmlFor="firstName">
                            First Name
                        </label>

                        <input
                            id="firstName"
                            name="firstName"
                            autoComplete="given-name"
                            defaultValue={user.firstName}
                            required
                        />

                        <label htmlFor="lastName">
                            Last Name
                        </label>

                        <input
                            id="lastName"
                            name="lastName"
                            autoComplete="family-name"
                            defaultValue={user.lastName}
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
                            defaultValue={user.email}
                            required
                        />
                    </fieldset>

                    {/* Shipping Address */}

                    <AddressFields
                        prefix="shipping"
                        title="Default Shipping Address"
                        address={user.shippingAddress}
                    />

                    {/* Billing Address */}

                    <AddressFields
                        prefix="billing"
                        title="Default Billing Address"
                        address={user.billingAddress}
                    />

                    {/* Card Information */}

                    <CardFields user={user} />

                    {/* Status Messages */}

                    {error && (
                        <p
                            role="alert"
                            style={{ color: "red" }}
                        >
                            {error}
                        </p>
                    )}

                    {success && (
                        <p role="status">
                            {success}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={busy}
                    >
                        {busy
                            ? "Saving..."
                            : "Save Changes"}
                    </button>

                </form>

                {/* Purchase History */}

                <section aria-labelledby="history-heading">

                    <h3 id="history-heading">
                        Purchase History
                    </h3>

                    <p>
                        View your previous purchases,
                        order details and order status.
                    </p>

                    <Link to="/orders/all">
                        View Purchase History
                    </Link>

                </section>

                {/* Sign Out */}

                <button
                    type="button"
                    onClick={handleLogout}
                    disabled={busy}
                    style={{ marginTop: "15px" }}
                >
                    Sign Out
                </button>

            </div>
        </div>
    );
}

// Authentication

export default function Account() {
    const { user, loading } = useAuth();

    if (loading) {
        return (
            <p role="status">
                Loading account...
            </p>
        );
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    return (
        <AccountForm
            key={user.id}
            user={user}
        />
    );
}
