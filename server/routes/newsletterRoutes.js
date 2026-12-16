import express from "express";
import { requireAuth, requireAdmin } from "../middleware/auth.js";
import {
    getMySubscription,
    subscribe,
    unsubscribe,
    sendDiscount
} from "../controllers/newsletterController.js";

const router = express.Router();

router.use(requireAuth);

router.get("/me", getMySubscription);
router.post("/", subscribe);
router.delete("/", unsubscribe);

router.post("/discount", requireAdmin, sendDiscount);

export default router;
