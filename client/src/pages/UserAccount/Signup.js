import React, { useState } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import './auth.css';

function Signup() {
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);

    const navigate = useNavigate();

    const handleSignup = async (e) => {
        e.preventDefault();
        setError('');
        setBusy(true);

        try {
            await axios.post('/api/auth/signup', {
                firstName,
                lastName,
                email,
                password
            });

            navigate('/login', {
                state: { registered: true }
            });
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to create account. Please try again.'
            );
        } finally {
            setBusy(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-card signup-card">
                <h2>Create an Account</h2>

                <form onSubmit={handleSignup}>
                    <label htmlFor="firstName">
                        First Name (*)
                    </label>
                    <input
                        id="firstName"
                        type="text"
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        required
                    />

                    <label htmlFor="lastName">
                        Last Name (*)
                    </label>
                    <input
                        id="lastName"
                        type="text"
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        required
                    />

                    <label htmlFor="email">
                        Email (*)
                    </label>
                    <input
                        id="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />

                    <label htmlFor="password">
                        Password (*)
                    </label>
                    <input
                        id="password"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        minLength={8}
                        required
                    />

                    {error && (
                        <p style={{ color: 'red' }} role="alert">
                            {error}
                        </p>
                    )}

                    <button type="submit" disabled={busy}>
                        {busy ? 'Creating Account...' : 'Sign Up'}
                    </button>

                    <p className="signup-footer">
                        Already have an account?{' '}
                        <Link to="/login">Sign In</Link>
                    </p>
                </form>
            </div>
        </div>
    );
}

export default Signup;