import { useState } from "react";
import axios from "axios";

const authConfig = () => ({
    headers: {
        Authorization: `Bearer ${localStorage.getItem("gloriosaToken")}`
    }
});

const DiscountForm = () => {
    const [subject, setSubject] = useState("");
    const [message, setMessage] = useState("");
    const [busy, setBusy] = useState(false);
    const [status, setStatus] = useState("");
    const [error, setError] = useState("");

    const handleSubmit = async (event) => {
        event.preventDefault();
        setStatus("");
        setError("");

        if (!subject.trim() || !message.trim()) {
            setError("Enter a subject and a message.");
            return;
        }

        setBusy(true);

        try {
            const { data } = await axios.post(
                "/api/newsletter/discount",
                { subject, message },
                authConfig()
            );
            setStatus(`Discount sent to ${data.recipients} subscriber(s).`);
            setSubject("");
            setMessage("");
        } catch (err) {
            setError(
                err.response?.data?.message || "Unable to send the discount."
            );
        } finally {
            setBusy(false);
        }
    };

    return (
        <form className="discount-form" onSubmit={handleSubmit}>
            <h2 className="discount-form__title">Discount Form</h2>

            <label htmlFor="discount-subject">Subject*</label>
            <input
                id="discount-subject"
                type="text"
                maxLength={100}
                value={subject}
                onChange={(event) => setSubject(event.target.value)}
            />

            <label htmlFor="discount-message">Message*</label>
            <textarea
                id="discount-message"
                rows={5}
                maxLength={2000}
                value={message}
                onChange={(event) => setMessage(event.target.value)}
            />

            {error && <p className="discount-form__error" role="alert">{error}</p>}
            {status && <p className="discount-form__status" role="status">{status}</p>}

            <button
                type="submit"
                className="discount-form__button"
                disabled={busy}
            >
                {busy ? "Sending..." : "Send to Subscribers"}
            </button>
        </form>
    );
};

export default DiscountForm;