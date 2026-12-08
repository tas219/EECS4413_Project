import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { CircleUserRound } from "lucide-react";
import axios from "axios";
import { useAuth } from "./AuthContext";
import "./auth.css";

const provinces = [
    "AB", "BC", "MB", "NB", "NL", "NS", "NT",
    "NU", "ON", "PE", "QC", "SK", "YT"
];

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

function readAddress(form, prefix) {
    return Object.fromEntries(
        addressFields.map(({ key }) => [
            key,
            String(
                form.get(`${prefix}-${key}`) ?? ""
            ).trim()
        ])
    );
}

function AccountForm({ user }) {
    const { setUser, logout } = useAuth();
    const navigate = useNavigate();

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [busy, setBusy] = useState(false);
    const [formVersion, setFormVersion] = useState(0);

    async function handleUpdate(event) {
        event.preventDefault();

        if (busy) return;

        setError("");
        setSuccess("");

        const form = new FormData(event.currentTarget);

        const field = name =>
            String(form.get(name) ?? "").trim();

        const profile = {
            firstName: field("firstName"),
            lastName: field("lastName"),
            email: field("email").toLowerCase(),

            shippingAddress: readAddress(
                form,
                "shipping"
            ),

            billingAddress: readAddress(
                form,
                "billing"
            ),

            paymentMethodId: field("paymentMethodId")
        };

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

        const postalCodePattern =
            /^[A-Z]\d[A-Z] ?\d[A-Z]\d$/i;

        for (const prefix of ["shipping", "billing"]) {
            const address = profile[`${prefix}Address`];

            if (
                Object.values(address).some(
                    value => value === ""
                )
            ) {
                setError(
                    `Please complete all fields for your ${prefix} address.`
                );
                return;
            }

            if (!provinces.includes(address.province)) {
                setError(
                    `Please select a valid ${prefix} province.`
                );
                return;
            }

            if (
                !postalCodePattern.test(
                    address.postalCode
                )
            ) {
                setError(
                    `Please enter a valid ${prefix} postal code.`
                );
                return;
            }
        }

        if (
            !["demo_approved", "demo_declined"].includes(
                profile.paymentMethodId
            )
        ) {
            setError("Please select a valid payment method.");
            return;
        }

        const token = localStorage.getItem(
            "gloriosaToken"
        );

        if (!token) {
            logout();
            navigate("/login", { replace: true });
            return;
        }

        setBusy(true);

        try {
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

            setUser(updatedUser);

            setFormVersion(
                version => version + 1
            );

            if (
                updatedUser.paymentMethodId !==
                profile.paymentMethodId
            ) {
                setSuccess(
                    "Profile updated, but the payment method was not saved."
                );
            } else {
                setSuccess(
                    "Account updated successfully."
                );
            }

        } catch (err) {
            if (err.response?.status === 401) {
                logout();

                navigate("/login", {
                    replace: true
                });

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

    function handleLogout() {
        logout();

        navigate("/", {
            replace: true
        });
    }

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
                >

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

                    <AddressFields
                        prefix="shipping"
                        title="Default Shipping Address"
                        address={user.shippingAddress}
                    />

                    <AddressFields
                        prefix="billing"
                        title="Default Billing Address"
                        address={user.billingAddress}
                    />

                    <fieldset>

                        <legend>
                            Default Payment Method
                        </legend>

                        <label htmlFor="paymentMethodId">
                            Saved Credit Card
                        </label>

                        <select
                            id="paymentMethodId"
                            name="paymentMethodId"
                            defaultValue={
                                user.paymentMethodId ??
                                "demo_approved"
                            }
                            required
                        >

                            <option value="demo_approved">
                                Test Card ending in 4242
                            </option>

                            <option value="demo_declined">
                                Test Card — Authorization Declined
                            </option>

                        </select>

                        <p>
                            This website uses simulated
                            credit card payments.
                            No real charges will be made.
                        </p>

                    </fieldset>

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