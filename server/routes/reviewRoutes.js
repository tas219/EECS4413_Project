import express from "express";
import { requireAuth } from "../middleware/auth.js";
import {
    getProductReviews,
    getMyReview,
    addReview,
    updateMyReview,
    deleteMyReview
} from "../controllers/reviewController.js";

const router = express.Router();

// Public
router.get("/products/:productId/reviews", getProductReviews);

// Logged in
router.get("/products/:productId/reviews/me", requireAuth, getMyReview);
router.post("/products/:productId/reviews", requireAuth, addReview);
router.put("/products/:productId/reviews/me", requireAuth, updateMyReview);
router.delete("/products/:productId/reviews/me", requireAuth, deleteMyReview);

export default router;