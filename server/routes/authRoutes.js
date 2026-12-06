import express from "express";

import {
    signup,
    login,
    getCurrentUser,
    updateCurrentUser
} from "../controllers/authController.js";

import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

// Public routes
router.post("/signup", signup);
router.post("/login", login);

// Protected routes
router.get("/me", requireAuth, getCurrentUser);
router.put("/me", requireAuth, updateCurrentUser);

export default router;