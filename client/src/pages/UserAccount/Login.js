import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext';
import './auth.css';

function Login() {
    const navigate = useNavigate();
    const { passwordLogin } = useAuth();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');
        setBusy(true);

        try {
            const user = await passwordLogin(email, password);

            if (user.role === 'admin') {
                navigate('/admin', { replace: true });
            } else {
                navigate('/', { replace: true });
            }
            
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to sign in. Please try again.'
            );
        } finally {
            setBusy(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-card login-card">
                <h2>Sign In</h2>

                <form onSubmit={handleLogin}>

                    <label htmlFor="email">Email</label>

                    <input
                        id="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />

                    <label htmlFor="password">Password</label>

                    <input
                        id="password"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />

                    {error && (
                        <p style={{
                            color: 'red',
                            fontSize: '12px'
                        }} role="alert">
                            {error}
                        </p>
                    )}

                    <button type="submit" disabled={busy}>
                        {busy ? 'Signing In...' : 'Sign In'}
                    </button>

                    <div className="auth-links">
                        <Link to="/signup">Sign up here</Link>

                        <Link to="/forgot-password">
                            Forgot Password?
                        </Link>
                    </div>

                </form>
            </div>
        </div>
    );
}

export default Login;