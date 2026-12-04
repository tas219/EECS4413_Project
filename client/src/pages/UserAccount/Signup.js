
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import './auth.css';

function Signup() {
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const handleSignup = (e) => {
        e.preventDefault();

        // Backend registration will be added later
        alert('Sign up submitted');
    };

    return (
        <div className="auth-page">
            <div className="auth-card signup-card">
                <h2>Create an Account</h2>

                <form onSubmit={handleSignup}>
                    <label htmlFor="firstName">First Name (*)</label>
                    <input
                        id="firstName"
                        type="text"
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        required
                    />

                    <label htmlFor="lastName">Last Name (*)</label>
                    <input
                        id="lastName"
                        type="text"
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        required
                    />

                    <label htmlFor="email">Email (*)</label>
                    <input
                        id="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />

                    <label htmlFor="password">Password (*)</label>
                    <input
                        id="password"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />

                    <button type="submit">Sign Up</button>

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
