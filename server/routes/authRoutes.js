import express from "express";
import rateLimit from "express-rate-limit";

import {
    signup,
    login,
    getCurrentUser,
    updateCurrentUser,
    forgotPassword,
    resetPassword
} from "../controllers/authController.js";

import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

// Limit password reset requests.
const forgotPasswordLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        message: "Too many password reset requests. Please try again later."
    }
});

const resetPasswordLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        message: "Too many attempts. Please try again later."
    }
});

// Public routes
router.post("/signup", signup);
router.post("/login", login);

// Password reset routes
router.post(
    "/forgot-password",
    forgotPasswordLimiter,
    forgotPassword
);

router.post(
    "/reset-password",
    resetPasswordLimiter,
    resetPassword
);

// Protected routes
router.get("/me", requireAuth, getCurrentUser);
router.put("/me", requireAuth, updateCurrentUser);

export default router;