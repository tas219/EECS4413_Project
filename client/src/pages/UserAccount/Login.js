import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext';
import './auth.css';

export default function Login() {
    const navigate = useNavigate();
    const { state } = useLocation();
    const { passwordLogin } = useAuth();

    const returnToCheckout = state?.returnTo === '/checkout';

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);

    // Password visibility
    const [showPassword, setShowPassword] = useState(false);

    async function handleLogin(event) {
        event.preventDefault();
        setError('');
        setBusy(true);

        try {
            const user = await passwordLogin(email, password);

            if (user.role === 'admin') {
                navigate('/admin', { replace: true });
            } else {
                navigate(state?.returnTo || '/', {
                    replace: true
                });
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to sign in. Please try again.'
            );
        } finally {
            setBusy(false);
        }
    }

    return (
        <div className="auth-page">
            <div className="auth-card login-card">
                <h2>Sign In</h2>

                {state?.registered && (
                    <p role="status">
                        Account created. Sign in to continue.
                    </p>
                )}

                <form onSubmit={handleLogin}>
                    <label htmlFor="email">Email</label>

                    <input
                        id="email"
                        type="email"
                        autoComplete="email"
                        value={email}
                        onChange={event =>
                            setEmail(event.target.value)
                        }
                        required
                    />

                    <label htmlFor="password">Password</label>

                    <div className="password-wrapper">
                        <input
                            id="password"
                            type={showPassword ? 'text' : 'password'}
                            autoComplete="current-password"
                            value={password}
                            onChange={event =>
                                setPassword(event.target.value)
                            }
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

                    <button type="submit" disabled={busy}>
                        {busy ? 'Signing In...' : 'Sign In'}
                    </button>

                    <div className="auth-links">
                        <Link
                            to="/signup"
                            state={
                                returnToCheckout
                                    ? { returnTo: '/checkout' }
                                    : undefined
                            }
                        >
                            Sign up here
                        </Link>

                        <Link to="/forgot-password">
                            Forgot Password?
                        </Link>
                    </div>
                </form>
            </div>
        </div>
    );
}