import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import './auth.css';

function ForgotPassword() {
    const [searchParams] = useSearchParams();
    const token = searchParams.get('token');

    const [step, setStep] = useState(token ? 3 : 1);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);

    // Password visibility
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    // Request a password reset email
    const handleSend = async (e) => {
        e.preventDefault();
        setError('');
        setBusy(true);

        try {
            await axios.post('/api/auth/forgot-password', {
                email: email.trim()
            });

            setStep(2);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to request password reset. Please try again.'
            );

        } finally {
            setBusy(false);
        }
    };

    // Reset password using the emailed token
    const handleReset = async (e) => {
        e.preventDefault();
        setError('');

        if (password.length < 8) {
            setError(
                'Password must contain at least 8 characters.'
            );
            return;
        }

        if (password !== confirmPassword) {
            setError('Passwords do not match.');
            return;
        }

        setBusy(true);

        try {
            await axios.post('/api/auth/reset-password', {
                token,
                password
            });

            setPassword('');
            setConfirmPassword('');
            setShowPassword(false);
            setShowConfirmPassword(false);
            setStep(4);

            // Remove the used token from the browser URL
            window.history.replaceState(
                {},
                '',
                '/forgot-password'
            );

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to reset password. Please try again.'
            );

        } finally {
            setBusy(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-card forgot-card">

                {/* Step 1: Request password reset */}
                {step === 1 && (
                    <>
                        <h2>Forgot Password?</h2>

                        <p className="auth-description">
                            Enter your email address and we will
                            send you a secure link to reset
                            your password.
                        </p>

                        <form onSubmit={handleSend}>
                            <label htmlFor="email">
                                Email
                            </label>

                            <input
                                id="email"
                                type="email"
                                autoComplete="email"
                                value={email}
                                onChange={(e) =>
                                    setEmail(e.target.value)
                                }
                                required
                            />

                            {error && (
                                <p
                                    role="alert"
                                    style={{
                                        color: 'red',
                                        fontSize: '12px'
                                    }}
                                >
                                    {error}
                                </p>
                            )}

                            <button
                                type="submit"
                                disabled={busy}
                            >
                                {busy
                                    ? 'Sending...'
                                    : 'Send Reset Link'}
                            </button>
                        </form>

                        <p className="signup-footer">
                            <Link to="/login">
                                Back to Sign In
                            </Link>
                        </p>
                    </>
                )}

                {/* Step 2: Email requested */}
                {step === 2 && (
                    <>
                        <h2>Check Your Email</h2>

                        <p className="auth-description">
                            If an account exists with the
                            email address you entered, a
                            password reset link will be sent.
                        </p>

                        <p className="auth-description">
                            The link will expire in 15 minutes.
                            Please check your spam folder if
                            you cannot find the email.
                        </p>

                        <p className="signup-footer">
                            <button
                                type="button"
                                className="forgot-password"
                                onClick={() => {
                                    setError('');
                                    setStep(1);
                                }}
                            >
                                Try Again
                            </button>
                        </p>

                        <p className="signup-footer">
                            <Link to="/login">
                                Back to Sign In
                            </Link>
                        </p>
                    </>
                )}

                {/* Step 3: Create a new password */}
                {step === 3 && (
                    <>
                        <h2>Reset Password</h2>

                        <p className="auth-description">
                            Enter and confirm your new password.
                        </p>

                        <form onSubmit={handleReset}>

                            {/* New Password */}
                            <label htmlFor="newPassword">
                                New Password
                            </label>

                            <div className="password-wrapper">
                                <input
                                    id="newPassword"
                                    type={
                                        showPassword
                                            ? 'text'
                                            : 'password'
                                    }
                                    autoComplete="new-password"
                                    value={password}
                                    minLength={8}
                                    onChange={(e) =>
                                        setPassword(e.target.value)
                                    }
                                    required
                                />

                                <button
                                    type="button"
                                    className="password-toggle"
                                    onClick={() =>
                                        setShowPassword(
                                            !showPassword
                                        )
                                    }
                                    aria-label={
                                        showPassword
                                            ? 'Hide new password'
                                            : 'Show new password'
                                    }
                                >
                                    {showPassword
                                        ? 'Hide'
                                        : 'Show'}
                                </button>
                            </div>

                            {/* Confirm Password */}
                            <label htmlFor="confirmPassword">
                                Confirm Password
                            </label>

                            <div className="password-wrapper">
                                <input
                                    id="confirmPassword"
                                    type={
                                        showConfirmPassword
                                            ? 'text'
                                            : 'password'
                                    }
                                    autoComplete="new-password"
                                    value={confirmPassword}
                                    minLength={8}
                                    onChange={(e) =>
                                        setConfirmPassword(
                                            e.target.value
                                        )
                                    }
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
                                    {showConfirmPassword
                                        ? 'Hide'
                                        : 'Show'}
                                </button>
                            </div>

                            {error && (
                                <p
                                    role="alert"
                                    style={{
                                        color: 'red',
                                        fontSize: '12px'
                                    }}
                                >
                                    {error}
                                </p>
                            )}

                            <button
                                type="submit"
                                disabled={busy}
                            >
                                {busy
                                    ? 'Resetting...'
                                    : 'Reset Password'}
                            </button>
                        </form>

                        <p className="signup-footer">
                            <a href="/forgot-password">
                                Request a New Reset Link
                            </a>
                        </p>
                    </>
                )}

                {/* Step 4: Password successfully changed */}
                {step === 4 && (
                    <div className="reset-success">
                        <div className="success-icon">
                            &#10003;
                        </div>

                        <h2>
                            Password Changed Successfully!
                        </h2>

                        <p className="auth-description">
                            Your password has been updated.
                            You can now sign in using your
                            new password.
                        </p>

                        <Link
                            to="/login"
                            className="reset-login-button"
                        >
                            Sign In
                        </Link>
                    </div>
                )}

            </div>
        </div>
    );
}

export default ForgotPassword;