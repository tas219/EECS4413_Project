import { randomUUID } from "node:crypto";
import {
    createOrderWithStock,
    findCustomerOrders,
    findCustomerOrder
} from "../dao/orderDAO.js";

import { sendOrderConfirmation } from "../services/emailService.js";

const provinces = new Set([
    "AB", "BC", "MB", "NB", "NL", "NS", "NT",
    "NU", "ON", "PE", "QC", "SK", "YT"
]);

const addressFields = ["address", "city", "province", "postalCode", "phone"];

function parseAddress(value) {
    if (!value || typeof value !== "object" || Array.isArray(value)) {
        return null;
    }

    const address = {};

    for (const field of addressFields) {
        if (typeof value[field] !== "string" || !value[field].trim()) {
            return null;
        }

        address[field] = value[field].trim();
    }

    address.province = address.province.toUpperCase();
    const postalCode = address.postalCode.replace(/\s/g, "").toUpperCase();

    if (!provinces.has(address.province) || !/^[A-Z]\d[A-Z]\d[A-Z]\d$/.test(postalCode)) {
        return null;
    }

    address.postalCode = `${postalCode.slice(0, 3)} ${postalCode.slice(3)}`;
    return address;
}

function parseItems(items) {
    if (!Array.isArray(items) || items.length === 0) {
        return null;
    }

    const quantities = new Map();

    for (const item of items) {
        if (
            typeof item?.productId !== "string" ||
            !/^[a-f0-9]{24}$/i.test(item.productId) ||
            !Number.isSafeInteger(item.quantity) ||
            item.quantity < 1
        ) {
            return null;
        }

        const productId = item.productId.toLowerCase();
        const quantity = (quantities.get(productId) ?? 0) + item.quantity;

        if (!Number.isSafeInteger(quantity)) {
            return null;
        }

        quantities.set(productId, quantity);
    }

    return Array.from(quantities, ([productId, quantity]) => ({
        productId,
        quantity
    }));
}

export async function placeOrder(req, res) {
    const body = req.body ?? {};
    const items = parseItems(body.items);

    if (!items) {
        return res.status(400).json({
            message: "Your cart must contain valid products and quantities."
        });
    }

    const shippingAddress = parseAddress(body.shippingAddress);
    const billingAddress = parseAddress(body.billingAddress);

    if (!shippingAddress || !billingAddress) {
        return res.status(400).json({
            message: "Enter complete shipping and billing addresses with valid postal codes."
        });
    }

    if (body.paymentMethodId === "payment_declined") {
        return res.status(422).json({
            message: "Credit Card Authorization Failed."
        });
    }

    if (body.paymentMethodId !== "payment_approved") {
        return res.status(400).json({
            message: "Choose a valid demo payment method."
        });
    }

    try {
        const order = await createOrderWithStock({
            orderNumber: `GL-${randomUUID().toUpperCase()}`,
            customerId: req.user._id,
            customer: {
                firstName: req.user.firstName,
                lastName: req.user.lastName,
                email: req.user.email
            },
            shippingAddress,
            billingAddress,
            items
        });

        // Send confirmation email using EmailJS
        // Only runs after successful payment and order creation
        sendOrderConfirmation(order).catch(error => {
            console.error("Confirmation email error:", error);
        });

        return res.status(201).json({ order });

    } catch (error) {
        if (error.status === 409) {
            return res.status(409).json({ message: error.message });
        }

        console.error("Place order error:", error);
        return res.status(500).json({ message: "Unable to place order." });
    }
}

export async function getMyOrders(req, res) {
    try {
        const orders = await findCustomerOrders(req.user._id);
        return res.json({ orders });
    } catch (error) {
        console.error("Load purchase history error:", error);
        return res.status(500).json({ message: "Unable to load purchase history." });
    }
}

export async function getMyOrder(req, res) {
    try {
        const order = await findCustomerOrder(
            req.user._id,
            req.params.orderNumber
        );

        if (!order) {
            return res.status(404).json({ message: "Order not found." });
        }

        return res.json({ order });
    } catch (error) {
        console.error("Load order error:", error);
        return res.status(500).json({ message: "Unable to load order." });
    }
}