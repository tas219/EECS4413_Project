import express from "express";
import { requireAuth } from "../middleware/auth.js";
import {
    placeOrder,
    getMyOrders,
    getMyOrder
} from "../controllers/orderController.js";

const router = express.Router();

router.use(requireAuth);

router.post("/", placeOrder);
router.get("/", getMyOrders);
router.get("/:orderNumber", getMyOrder);

export default router;