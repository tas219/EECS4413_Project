
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import './auth.css';

function ForgotPassword() {
    const [step, setStep] = useState(1);
    const [email, setEmail] = useState('');
    const [code, setCode] = useState('');
    const [password, setPassword] = useState('');

    // Frontend prototype only.
    // No email is actually sent.
    const handleSend = (e) => {
        e.preventDefault();
        setStep(2);
    };

    // Accepts any six-digit code for demonstration.
    // Does not update the password in the database.
    const handleReset = (e) => {
        e.preventDefault();
        setPassword('');
        setCode('');
        setStep(3);
    };

    return (
        <div className="auth-page">
            <div className="auth-card forgot-card">

                {/* Step 1: Forgot Password */}
                {step === 1 && (
                    <>
                        <h2>Forgot Password?</h2>

                        <p className="auth-description">
                            Enter your email address and we will
                            send you a verification code to reset
                            your password.
                        </p>

                        <form onSubmit={handleSend}>
                            <label htmlFor="email">
                                Email
                            </label>

                            <input
                                id="email"
                                type="email"
                                value={email}
                                onChange={(e) =>
                                    setEmail(e.target.value)
                                }
                                required
                            />

                            <button type="submit">
                                Send
                            </button>
                        </form>

                        <p className="signup-footer">
                            <Link to="/login">
                                Back to Sign In
                            </Link>
                        </p>
                    </>
                )}

                {/* Step 2: Verification */}
                {step === 2 && (
                    <>
                        <h2>Check Your Email</h2>

                        <p className="auth-description">
                            Enter the 6-digit verification code
                            and your new password.
                        </p>

                        <form onSubmit={handleReset}>
                            <label htmlFor="code">
                                Verification Code
                            </label>

                            <input
                                id="code"
                                type="text"
                                inputMode="numeric"
                                pattern="[0-9]{6}"
                                maxLength={6}
                                value={code}
                                onChange={(e) =>
                                    setCode(
                                        e.target.value.replace(/\D/g, '')
                                    )
                                }
                                required
                            />

                            <label htmlFor="newPassword">
                                New Password
                            </label>

                            <input
                                id="newPassword"
                                type="password"
                                autoComplete="new-password"
                                value={password}
                                onChange={(e) =>
                                    setPassword(e.target.value)
                                }
                                required
                            />

                            <button type="submit">
                                Reset Password
                            </button>
                        </form>

                        <p className="signup-footer">
                            <button
                                type="button"
                                className="forgot-password"
                                onClick={() => setStep(1)}
                            >
                                Back
                            </button>
                        </p>
                    </>
                )}

                {/* Step 3: Simulated Success */}
                {step === 3 && (
                    <div className="reset-success">
                        <div className="success-icon">
                            &#10003;
                        </div>

                        <h2>
                            Password Changed Successfully!
                        </h2>

                        <p className="auth-description">
                            You have completed the password
                            reset demonstration.
                        </p>

                        <Link
                            to="/login"
                            className="reset-login-button"
                        >
                            Sign In
                        </Link>
                    </div>
                )}

                <p className="demo-note">
                    Demo only: No email is sent or actual
                    password changed. Any 6-digit code is accepted.
                </p>

            </div>
        </div>
    );
}

export default ForgotPassword;
