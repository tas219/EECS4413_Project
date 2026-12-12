import mongoose from "mongoose";
import Review from "../models/Review.js";
import Order from "../models/Order.js";
import Product from "../models/Product.js";

export async function productExists(productId) {
    return Boolean(await Product.exists({ _id: productId }));
}

// A customer has bought a product if any non-cancelled order contains it.
// To require delivery instead, change the staus filter to "delivered".
export async function hasPurchased(customerId, productId) {
    const order = await Order.exists({
        customerId,
        "items.productId": productId,
        status: { $ne: "cancelled" }
    });

    return Boolean(order);
}

export function findProductReviews(productId, { skip = 0, limit = 3 } = {}) {
    return Review.find({ productId })
        .sort({ createdAt: -1, _id: -1 })
        .skip(skip)
        .limit(limit)
        .populate("userId", "firstName")
        .lean();
}

export async function getReviewSummary(productId) {
    const rows = await Review.aggregate([
        { $match: { productId: new mongoose.Types.ObjectId(productId) } },
        { $group: { _id: "$rating", count: { $sum: 1 } } }
    ]);

    const counts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    let total = 0;
    let sum = 0;

    for (const row of rows) {
        counts[row._id] = row.count;
        total += row.count;
        sum += row._id * row.count;
    }

    return {
        average: total ? Math.round((sum / total) * 10) / 10 : 0,
        total,
        counts,
        // Share of reviews that are 4 or 5 stars.
        recommendedPercent: total
            ? Math.round(((counts[4] + counts[5]) / total) * 100)
            : 0
    };
}

export function findUserReview(productId, userId) {
    return Review.findOne({ productId, userId }).lean();
}

export function createReview({ productId, userId, rating, comment }) {
    return Review.create({ productId, userId, rating, comment });
}

export function updateReview(productId, userId, { rating, comment }) {
    return Review.findOneAndUpdate(
        { productId, userId },
        { $set: { rating, comment } },
        { new: true, runValidators: true }
    ).lean();
}

export function deleteReview(productId, userId) {
    return Review.findOneAndDelete({ productId, userId }).lean();
}