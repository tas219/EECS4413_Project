import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { Star } from "lucide-react";
import { useAuth } from "../pages/UserAccount/AuthContext";
import StarRating from "./StarRating";
import ReviewForm from "./ReviewForm";

const PAGE_SIZE = 3;

const authConfig = () => ({
    headers: {
        Authorization: `Bearer ${localStorage.getItem("gloriosaToken")}`
    }
});

const formatDate = (value) => new Date(value).toLocaleDateString("en-CA");

const ReviewSection = ({ productId }) => {
    const { user, loading: authLoading } = useAuth();
    const navigate = useNavigate();

    const [reviews, setReviews] = useState([]);
    const [summary, setSummary] = useState(null);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(false);
    const [loading, setLoading] = useState(true);
    const [loadingMore, setLoadingMore] = useState(false);
    const [error, setError] = useState("");

    const [myReview, setMyReview] = useState(null);
    const [hasPurchased, setHasPurchased] = useState(false);
    const [showForm, setShowForm] = useState(false);
    const [notice, setNotice] = useState("");

    const fetchReviews = useCallback(async (pageToLoad) => {
        const { data } = await axios.get(
            `/api/products/${productId}/reviews`,
            { params: { page: pageToLoad, limit: PAGE_SIZE } }
        );
        return data;
    }, [productId]);

    const loadFirstPage = useCallback(async () => {
        try {
            setError("");
            const data = await fetchReviews(1);
            setReviews(data.reviews);
            setSummary(data.summary);
            setPage(1);
            setHasMore(data.hasMore);
        } catch (err) {
            setError(
                err.response?.data?.message || "Unable to load reviews."
            );
        } finally {
            setLoading(false);
        }
    }, [fetchReviews]);

    const loadMine = useCallback(async () => {
        if (!user) {
            setMyReview(null);
            setHasPurchased(false);
            return;
        }

        try {
            const { data } = await axios.get(
                `/api/products/${productId}/reviews/me`,
                authConfig()
            );
            setMyReview(data.review);
            setHasPurchased(data.hasPurchased);
        } catch (err) {
            setMyReview(null);
            setHasPurchased(false);
        }
    }, [user, productId]);

    useEffect(() => {
        loadFirstPage();
    }, [loadFirstPage]);

    useEffect(() => {
        if (!authLoading) loadMine();
    }, [authLoading, loadMine]);

    async function handleLoadMore() {
        try {
            setLoadingMore(true);
            const data = await fetchReviews(page + 1);

            setReviews((previous) => [
                ...previous,
                ...data.reviews.filter(
                    (review) => !previous.some((r) => r._id === review._id)
                )
            ]);
            setPage(page + 1);
            setHasMore(data.hasMore);
        } catch (err) {
            setError(
                err.response?.data?.message || "Unable to load more reviews."
            );
        } finally {
            setLoadingMore(false);
        }
    }

    function handleWriteClick() {
        setNotice("");

        if (!user) {
            navigate("/login", {
                state: { returnTo: `/products/${productId}` }
            });
            return;
        }

        if (!myReview && !hasPurchased) {
            setNotice(
                "Only customers who have purchased this product can write a review."
            );
            return;
        }

        setShowForm(true);
    }

    async function handleSaved() {
        setShowForm(false);
        await Promise.all([loadFirstPage(), loadMine()]);
    }

    const total = summary?.total ?? 0;
    const barWidth = (star) =>
        total ? ((summary.counts[star] || 0) / total) * 100 : 0;

    return (
        <section className="reviews" id="reviews">
            <div className="reviews__summary">
                <h2>Ratings &amp; Review ({total})</h2>

                {loading ? (
                    <p>Loading reviews...</p>
                ) : summary && (
                    <>
                        <h3>Summary</h3>

                        <div className="reviews__summary-body">
                            <div className="reviews__bars">
                                {[5, 4, 3, 2, 1].map((star) => (
                                    <div className="reviews__bar-row" key={star}>
                                        <span>{star}</span>
                                        <div className="reviews__bar">
                                            <div
                                                className="reviews__bar-fill"
                                                style={{ width: `${barWidth(star)}%` }}
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="reviews__average">
                                <p className="reviews__average-value">
                                    {summary.average.toFixed(1)}
                                    <Star size={22} className="stars__star" fill="currentColor" />
                                </p>
                                <p className="reviews__note">
                                    {total} {total === 1 ? "Review" : "Reviews"}
                                </p>

                                {total > 0 && (
                                    <>
                                        <p className="reviews__recommended">
                                            {summary.recommendedPercent}%
                                        </p>
                                        <p className="reviews__note">Recommended</p>
                                    </>
                                )}
                            </div>
                        </div>
                    </>
                )}

                {!showForm && (
                    <button
                        type="button"
                        className="reviews__button"
                        onClick={handleWriteClick}
                        disabled={authLoading}
                    >
                        {myReview ? "Edit Your Review" : "Write a Review"}
                    </button>
                )}

                {notice && (
                    <p role="alert" className="reviews__notice">
                        {notice}
                    </p>
                )}

                {showForm && user && (
                    <ReviewForm
                        productId={productId}
                        existing={myReview}
                        onSaved={handleSaved}
                        onCancel={() => setShowForm(false)}
                    />
                )}
            </div>

            <div className="reviews__list">
                {error && <p role="alert">{error}</p>}

                {!loading && !error && reviews.length === 0 && (
                    <p>No reviews yet.</p>
                )}

                {reviews.map((review) => (
                    <article className="reviews__item" key={review._id}>
                        <p className="reviews__name">{review.name}</p>
                        <StarRating value={review.rating} />
                        <p className="reviews__date">{formatDate(review.createdAt)}</p>
                        {review.comment && (
                            <p className="reviews__comment">{review.comment}</p>
                        )}
                    </article>
                ))}

                {hasMore && (
                    <button
                        type="button"
                        className="reviews__load-more"
                        onClick={handleLoadMore}
                        disabled={loadingMore}
                    >
                        {loadingMore ? "Loading..." : "Load more"}
                    </button>
                )}
            </div>
        </section>
    );
};

export default ReviewSection;