import { useState } from "react";
import axios from "axios";
import StarRating from "./StarRating";

const authConfig = () => ({
    headers: {
        Authorization: `Bearer ${localStorage.getItem("gloriosaToken")}`
    }
});

const ReviewForm = ({ productId, existing, onSaved, onCancel }) => {
    const editing = Boolean(existing);

    const [rating, setRating] = useState(existing?.rating || 0);
    const [comment, setComment] = useState(existing?.comment || "");
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);

    const url = `/api/products/${productId}/reviews`;

    async function handleSubmit(event) {
        event.preventDefault();

        if (rating < 1) {
            setError("Select a star rating.");
            return;
        }

        setBusy(true);
        setError("");

        try {
            const body = { rating, comment: comment.trim() };

            if (editing) {
                await axios.put(`${url}/me`, body, authConfig());
            } else {
                await axios.post(url, body, authConfig());
            }

            await onSaved();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to save your review."
            );
            setBusy(false);
        }
    }
    
    async function handleDelete() {
        if (!window.confirm("Delete your review?")) return;

        setBusy(true);
        setError("");

        try {
            await axios.delete(`${url}/me`, authConfig());
            await onSaved();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to delete your review."
            );
            setBusy(false);
        }
    }

    return (
        <form className="review-form" onSubmit={handleSubmit}>
            <div className="review-form__rating">
                <p className="review-form__label">Your Rating</p>
                <StarRating value={rating} size={36} onChange={setRating} />
            </div>

            <label className="visually-hidden" htmlFor="review-comment">
                Comment (optional)
            </label>
            <textarea
                id="review-comment"
                rows={5}
                maxLength={1000}
                placeholder="Add a comment..."
                value={comment}
                onChange={(event) => setComment(event.target.value)}
            />

            {error && (
                <p role="alert" className="review-form__error">
                    {error}
                </p>
            )}

            <div className="review-form__actions">
                <button
                    type="submit"
                    className="review-form__submit"
                    disabled={busy}
                >
                    {busy ? "Saving..." : editing ? "Save Changes" : "Submit Review"}
                </button>

                <button
                    type="button"
                    className="review-form__cancel"
                    onClick={onCancel}
                    disabled={busy}
                >
                    Cancel
                </button>

                {editing && (
                    <button
                        type="button"
                        className="review-form__delete"
                        onClick={handleDelete}
                        disabled={busy}
                    >
                        Delete review
                    </button>
                )}
            </div>
        </form>
    );
};

export default ReviewForm;