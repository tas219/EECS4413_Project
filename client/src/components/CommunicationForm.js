import { useState } from "react";
import axios from "axios";

const authConfig = () => ({
    headers: {
        Authorization: `Bearer ${localStorage.getItem("gloriosaToken")}`
    }
});

const CommunicationForm = () => {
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
                "/api/newsletter/communication",
                { subject, message },
                authConfig()
            );
            setStatus(`Message sent to ${data.recipients} subscriber(s).`);
            setSubject("");
            setMessage("");
        } catch (err) {
            setError(
                err.response?.data?.message || "Unable to send the message."
            );
        } finally {
            setBusy(false);
        }
    };

    return (
        <form className="communication-form" onSubmit={handleSubmit}>
            <h2 className="communication-form__title">Communication Form</h2>

            <label htmlFor="communication-subject">Subject*</label>
            <input
                id="communication-subject"
                type="text"
                maxLength={100}
                value={subject}
                onChange={(event) => setSubject(event.target.value)}
            />

            <label htmlFor="communication-message">Message*</label>
            <textarea
                id="communication-message"
                rows={5}
                maxLength={2000}
                value={message}
                onChange={(event) => setMessage(event.target.value)}
            />

            {error && <p className="communication-form__error" role="alert">{error}</p>}
            {status && <p className="communication-form__status" role="status">{status}</p>}

            <button
                type="submit"
                className="communication-form__button"
                disabled={busy}
            >
                {busy ? "Sending..." : "Send to Subscribers"}
            </button>
        </form>
    );
};

export default CommunicationForm;