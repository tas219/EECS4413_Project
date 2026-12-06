import React, { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "./AuthContext";
import { CircleUserRound } from "lucide-react";
import axios from "axios";
import "./auth.css";

function Account() {
    const { user, loading } = useAuth();

    if (loading) {
        return <p>Loading account...</p>;
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    return <AccountForm key={user.id} user={user} />;
}

function AccountForm({ user }) {
    const { setUser, logout } = useAuth();
    const navigate = useNavigate();

    const [firstName, setFirstName] = useState(user.firstName);
    const [lastName, setLastName] = useState(user.lastName);
    const [email, setEmail] = useState(user.email);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [busy, setBusy] = useState(false);

    const handleUpdate = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");
        setBusy(true);

        try {
            const token = localStorage.getItem("gloriosaToken");

            const res = await axios.put(
                "/api/auth/me",
                {
                    firstName,
                    lastName,
                    email
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setUser(res.data.user);
            setSuccess("Account updated successfully.");

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to update account."
            );
        } finally {
            setBusy(false);
        }
    };

    const handleLogout = () => {
        logout();
        navigate("/", { replace: true });
    };

    return (
        <div className="auth-page">
            <div className="auth-card signup-card">

                <CircleUserRound size={48} />

                <h2>My Account</h2>

                <p>
                    Welcome, {user.firstName}!
                </p>

                <form onSubmit={handleUpdate}>

                    <label htmlFor="firstName">
                        First Name
                    </label>

                    <input
                        id="firstName"
                        type="text"
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        required
                    />

                    <label htmlFor="lastName">
                        Last Name
                    </label>

                    <input
                        id="lastName"
                        type="text"
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        required
                    />

                    <label htmlFor="email">
                        Email
                    </label>

                    <input
                        id="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />

                    {error && (
                        <p style={{ color: "red" }} role="alert">
                            {error}
                        </p>
                    )}

                    {success && (
                        <p style={{ color: "green" }} role="status">
                            {success}
                        </p>
                    )}

                    <button type="submit" disabled={busy}>
                        {busy ? "Saving..." : "Save Changes"}
                    </button>

                    <button
                        type="button"
                        onClick={handleLogout}
                        disabled={busy}
                        style={{ marginTop: "15px" }}
                    >
                        Sign Out
                    </button>

                </form>
            </div>
        </div>
    );
}

export default Account;