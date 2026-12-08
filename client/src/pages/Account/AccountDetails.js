import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Account.css';

const PROFILE_KEY = 'gloriosa.accountProfile';
const emptyProfile = {
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    province: '',
    postalCode: ''
};

const provinces = [
    'Alberta', 'British Columbia', 'Manitoba', 'New Brunswick',
    'Newfoundland and Labrador', 'Northwest Territories', 'Nova Scotia',
    'Nunavut', 'Ontario', 'Prince Edward Island', 'Quebec',
    'Saskatchewan', 'Yukon'
];

function readProfile() {
    return {
        ...emptyProfile,
        ...JSON.parse(localStorage.getItem(PROFILE_KEY) ?? '{}')
    };
}

function Detail({ label, value }) {
    return (
        <div>
            <dt>{label}</dt>
            <dd>{value || '—'}</dd>
        </div>
    );
}

function Field({ name, label, value, type = 'text' }) {
    return (
        <label className="account-field">
            {label}
            <input name={name} type={type} defaultValue={value} required />
        </label>
    );
}

export default function AccountDetails() {
    const profile = readProfile();

    return (
        <section className="account-card account-card--details">
            <h1>Account Details</h1>

            <dl className="account-details">
                <div className="account-row">
                    <Detail label="First Name:" value={profile.firstName} />
                    <Detail label="Last Name:" value={profile.lastName} />
                </div>
                <div className="account-row">
                    <Detail label="Email:" value={profile.email} />
                    <Detail label="Phone Number:" value={profile.phone} />
                </div>
                <Detail label="Address:" value={profile.address} />
                <div className="account-row account-row--three">
                    <Detail label="City:" value={profile.city} />
                    <Detail label="Province:" value={profile.province} />
                    <Detail label="Postal Code:" value={profile.postalCode} />
                </div>
            </dl>

            <div className="account-actions">
                <Link className="account-button" to="/account/edit">Edit</Link>
            </div>
        </section>
    );
}

export function EditProfile() {
    const [profile] = useState(readProfile);
    const navigate = useNavigate();

    function saveProfile(event) {
        event.preventDefault();
        const values = Object.fromEntries(new FormData(event.currentTarget));
        localStorage.setItem(PROFILE_KEY, JSON.stringify(values));
        navigate('/account/details');
    }

    return (
        <section className="account-card account-card--pink">
            <h1>Edit Profile</h1>

            <form className="account-form" onSubmit={saveProfile}>
                <div className="account-row">
                    <Field name="firstName" label="First Name:" value={profile.firstName} />
                    <Field name="lastName" label="Last Name:" value={profile.lastName} />
                </div>
                <div className="account-row">
                    <Field name="email" label="Email:" type="email" value={profile.email} />
                    <Field name="phone" label="Phone Number:" type="tel" value={profile.phone} />
                </div>

                <Field name="address" label="Address:" value={profile.address} />

                <div className="account-row account-row--three">
                    <Field name="city" label="City:" value={profile.city} />
                    <label className="account-field">
                        Province
                        <select name="province" defaultValue={profile.province} required>
                            <option value="" disabled>Select a province</option>
                            {provinces.map(province => (
                                <option key={province}>{province}</option>
                            ))}
                        </select>
                    </label>
                    <Field name="postalCode" label="Postal Code:" value={profile.postalCode} />
                </div>

                <div className="account-actions">
                    <Link className="account-button account-button--pink" to="/account/details">
                        Cancel
                    </Link>
                    <button className="account-button" type="submit">Save Changes</button>
                </div>
            </form>
        </section>
    );
}

export function Payment() {
    return (
        <section className="account-card">
            <h1>Payment</h1>
            <p>Saved payment methods will appear here once billing is connected.</p>
            <Link className="account-link" to="/cart">Go to Cart</Link>
        </section>
    );
}