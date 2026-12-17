import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";

import { useAuth } from "../pages/UserAccount/AuthContext";

const authConfig = () => ({
    headers: {
        Authorization: `Bearer ${localStorage.getItem("gloriosaToken")}`
    }
});

const NewsletterToggle = () => {
    const { user, loading: authLoading } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const [subscribed, setSubscribed] = useState(false);
    const [busy, setBusy] = useState(false);
    const [message, setMessage] = useState("");

    useEffect(() => {
        setMessage("");

        if (!user) {
            setSubscribed(false);
            return;
        }

        let active = true;

        axios
            .get("/api/newsletter/me", authConfig())
            .then(({ data }) => {
                if (active) setSubscribed(data.subscribed);
            })
            .catch(() => {});

        return () => {
            active = false;
        };
    }, [user]);

    useEffect(() => {
    setMessage("");
}, [location.pathname]);

    useEffect(() => {
        if (!message) return;

        const timer = setTimeout(() => setMessage(""), 4000);
        return () => clearTimeout(timer);
    }, [message]);

    const handleClick = async () => {
        if (!user) {
            navigate("/login", { state: { returnTo: location.pathname } });
            return;
        }

        setBusy(true);
        setMessage("");

        try {
            if (subscribed) {
                await axios.delete("/api/newsletter", authConfig());
                setSubscribed(false);
                setMessage("You have been unsubscribed.");
            } else {
                await axios.post("/api/newsletter", {}, authConfig());
                setSubscribed(true);
                setMessage("Thank you for subscribing!");
            }
        } catch (err) {
            setMessage(
                err.response?.data?.message || "Something went wrong."
            );
        } finally {
            setBusy(false);
        }
    };

    if (authLoading) return null;

    let label = "Log in to subscribe";
    if (user) label = subscribed ? "Unsubscribe" : "Subscribe";

    return (
        <section className="newsletter" aria-labelledby="newsletter-title">
            <h2 id="newsletter-title" className="newsletter__title">
                Join Our Newsletter
            </h2>
            <p className="newsletter__text">
                Get notified about our new products, restocks and communications.
            </p>
            <button
                type="button"
                className="newsletter__button"
                onClick={handleClick}
                disabled={busy}
            >
                {busy ? "Please wait..." : label}
            </button>
            {message && (
                <p className="newsletter__message" role="status">
                    {message}
                </p>
            )}
        </section>
    );
};

export default NewsletterToggle;