
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import './auth.css';

function ForgotPassword() {
    const [email, setEmail] = useState('');
    const [submitted, setSubmitted] = useState(false);

    const handleReset = (e) => {
        e.preventDefault();

        // Backend email functionality will be added later
        setSubmitted(true);
    };

    return (
        <div className="auth-page">
            <div className="auth-card forgot-card">
                <h2>Forgot Password?</h2>

                {!submitted ? (
                    <form onSubmit={handleReset}>
                        <p className="auth-description">
                            Enter your email address to reset
                            your password.
                        </p>

                        <label htmlFor="email">Email</label>
                        <input
                            id="email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />

                        <button type="submit">
                            Send Reset Link
                        </button>
                    </form>
                ) : (
                    <div className="reset-message">
                        <h3>Check Your Email</h3>
                        <p>
                            If an account exists with this email,
                            you will receive a password reset link.
                        </p>
                    </div>
                )}

                <p className="signup-footer">
                    <Link to="/login">Back to Sign In</Link>
                </p>
            </div>
        </div>
    );
}

export default ForgotPassword;
