import express from "express";
import { requireAuth, requireAdmin } from "../middleware/auth.js";
import {
    getMySubscription,
    subscribe,
    unsubscribe,
    sendCommunication
} from "../controllers/newsletterController.js";

const router = express.Router();

router.use(requireAuth);

router.get("/me", getMySubscription);
router.post("/", subscribe);
router.delete("/", unsubscribe);

router.post("/communication", requireAdmin, sendCommunication);

export default router;
