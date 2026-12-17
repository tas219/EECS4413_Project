import express from "express";

import {
    requireAuth,
    requireAdmin
} from "../middleware/auth.js";

import {
    getDashboard,
    getProducts,
    getProductOptions,
    addProduct,
    updateStock,
    getCustomers,
    updateCustomer,
    getSalesOrders,
    getSalesOrder,
    updateOrderStatus
} from "../controllers/adminController.js";

const router = express.Router();

// Protect ALL admin routes.
router.use(requireAuth, requireAdmin);

// Dashboard
router.get("/dashboard", getDashboard);

// Products and inventory
router.get("/products", getProducts);
router.get("/product-options", getProductOptions);
router.post("/products", addProduct);
router.patch("/products/:id", addProduct);
router.patch("/products/:id/stock", updateStock);

// Customers
router.get("/customers", getCustomers);
router.patch("/customers/:id", updateCustomer);

// Sales history and order details
router.get("/orders", getSalesOrders);
router.get("/orders/:orderNumber", getSalesOrder);
router.patch("/orders/:orderNumber/status", updateOrderStatus);

export default router;