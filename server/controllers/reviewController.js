import mongoose from "mongoose";
import * as reviewDAO from "../dao/reviewDAO.js";

const DEFAULT_LIMIT = 3;
const MAX_LIMIT = 10;
const MAX_COMMENT_LENGTH = 1000;

const isValidId = (id) => mongoose.isValidObjectId(id);

function parseReviewBody(body) {
    const rating = Number(body?.rating);
    const comment =
        typeof body?.comment === "string" ? body.comment.trim() : "";

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
        return { error: "Rating must be a whole number from 1 to 5." };
    }

    if (comment.length > MAX_COMMENT_LENGTH) {
        return {
            error: `Comment must be ${MAX_COMMENT_LENGTH} characters or fewer.`
        };
    }

    return { rating, comment };
}

function toPublicReview(review) {
    return {
        _id: review._id,
        name: review.userId?.firstName || "Customer",
        rating: review.rating,
        comment: review.comment,
        createdAt: review.createdAt
    };
}

function toOwnReview(review) {
    return {
        _id: review._id,
        rating: review.rating,
        comment: review.comment,
        createdAt: review.createdAt
    };
}

// Public: reviews for a product, newest first, plus the rating summary.
export async function getProductReviews(req, res) {
    const { productId } = req.params;

    if (!isValidId(productId)) {
        return res.status(400).json({ message: "Invalid product ID." });
    }

    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(
        Math.max(parseInt(req.query.limit, 10) || DEFAULT_LIMIT, 1),
        MAX_LIMIT
    );

    try {
        if (!(await reviewDAO.productExists(productId))) {
            return res.status(404).json({ message: "Product not found." });
        }

        const [reviews, summary] = await Promise.all([
            reviewDAO.findProductReviews(productId, {
                skip: (page - 1) * limit,
                limit
            }),
            reviewDAO.getReviewSummary(productId)
        ]);

        res.json({
            reviews: reviews.map(toPublicReview),
            summary,
            page,
            hasMore: page * limit < summary.total
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Unable to load reviews." });
    }
}

// Logged in: the user's own review and whether they may write one.
export async function getMyReview(req, res) {
    const { productId } = req.params;

    if (!isValidId(productId)) {
        return res.status(400).json({ message: "Invalid product ID." });
    }

    try {
        const [review, purchased] = await Promise.all([
            reviewDAO.findUserReview(productId, req.user._id),
            reviewDAO.hasPurchased(req.user._id, productId)
        ]);

        res.json({
            review: review ? toOwnReview(review) : null,
            hasPurchased: purchased
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Unable to load your review." });
    }
}

// Logged in and purchased: create a review.
export async function addReview(req, res) {
    const { productId } = req.params;

    if (!isValidId(productId)) {
        return res.status(400).json({ message: "Invalid product ID." });
    }

    const parsed = parseReviewBody(req.body);

    if (parsed.error) {
        return res.status(400).json({ message: parsed.error });
    }

    try {
        if (!(await reviewDAO.productExists(productId))) {
            return res.status(404).json({ message: "Product not found." });
        }

        if (!(await reviewDAO.hasPurchased(req.user._id, productId))) {
            return res.status(403).json({
                message:
                    "Only customers who have purchased this product can review it."
            });
        }

        const review = await reviewDAO.createReview({
            productId,
            userId: req.user._id,
            rating: parsed.rating,
            comment: parsed.comment
        });

        res.status(201).json({ review: toOwnReview(review) });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: "You have already reviewed this product."
            });
        }

        console.error(error);
        res.status(500).json({ message: "Unable to save your review." });
    }
}

// Logged in: edit your own review.
export async function updateMyReview(req, res) {
    const { productId } = req.params;

    if (!isValidId(productId)) {
        return res.status(400).json({ message: "Invalid product ID." });
    }

    const parsed = parseReviewBody(req.body);

    if (parsed.error) {
        return res.status(400).json({ message: parsed.error });
    }

    try {
        const review = await reviewDAO.updateReview(
            productId,
            req.user._id,
            { rating: parsed.rating, comment: parsed.comment }
        );

        if (!review) {
            return res.status(404).json({
                message: "You have not reviewed this product yet."
            });
        }

        res.json({ review: toOwnReview(review) });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Unable to update your review." });
    }
}

// Logged in: delete your own review.
export async function deleteMyReview(req, res) {
    const { productId } = req.params;

    if (!isValidId(productId)) {
        return res.status(400).json({ message: "Invalid product ID." });
    }

    try {
        const review = await reviewDAO.deleteReview(productId, req.user._id);

        if (!review) {
            return res.status(404).json({
                message: "You have not reviewed this product yet."
            });
        }

        res.json({ message: "Review deleted." });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Unable to delete your review." });
    }
}