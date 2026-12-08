import mongoose from "mongoose";
import Order from "../models/Order.js";
import Product from "../models/Product.js";

function stockConflict(message) {
    const error = new Error(message);
    error.status = 409;
    return error;
}

export async function createOrderWithStock({ items, ...orderData }) {
    return mongoose.connection.transaction(async session => {
        const products = await Product.find({
            _id: { $in: items.map(item => item.productId) }
        })
            .session(session)
            .populate("brandId", "name");

        const productsById = new Map(
            products.map(product => [String(product._id), product])
        );

        const orderItems = items.map(({ productId, quantity }) => {
            const product = productsById.get(productId);

            if (!product) {
                throw stockConflict("A product in your cart is no longer available.");
            }

            if (product.quantity < quantity) {
                throw stockConflict(`There is insufficient stock for ${product.name}.`);
            }

            return {
                productId: product._id,
                name: product.name,
                brand: product.brandId?.name ?? "",
                imageUrl: product.imageUrl,
                quantity,
                unitPriceCents: Math.round(product.price * 100)
            };
        });

        const subtotalCents = orderItems.reduce(
            (sum, item) => sum + item.unitPriceCents * item.quantity,
            0
        );
        const taxCents = Math.round(subtotalCents * 0.13);
        const shippingCents = 0;
        const totalCents = subtotalCents + taxCents + shippingCents;

        for (const item of orderItems) {
            const result = await Product.updateOne(
                { _id: item.productId, quantity: { $gte: item.quantity } },
                { $inc: { quantity: -item.quantity } },
                { session }
            );

            if (result.modifiedCount !== 1) {
                throw stockConflict(`Stock changed for ${item.name}. Check your cart and try again.`);
            }
        }

        return createOrder({
            ...orderData,
            items: orderItems,
            totals: {
                subtotalCents,
                taxCents,
                shippingCents,
                totalCents
            }
        }, { session });
    });
}

export function createOrder(orderData, { session } = {}) {
    const order = new Order(orderData);
    return order.save({ session });
}

export function findCustomerOrders(customerId) {
    return Order.find({ customerId })
        .sort({ createdAt: -1, _id: -1 })
        .lean();
}

export function findCustomerOrder(customerId, orderNumber) {
    return Order.findOne({ customerId, orderNumber }).lean();
}

export function findSalesOrders({
    customerId,
    productId,
    from,
    before,
    skip = 0,
    limit = 25
} = {}) {
    const filter = {};

    if (customerId) {
        filter.customerId = customerId;
    }

    if (productId) {
        filter["items.productId"] = productId;
    }

    if (from || before) {
        filter.createdAt = {};

        if (from) {
            filter.createdAt.$gte = from;
        }

        if (before) {
            filter.createdAt.$lt = before;
        }
    }

    return Order.find(filter)
        .sort({ createdAt: -1, _id: -1 })
        .skip(skip)
        .limit(limit)
        .lean();
}

export function findSalesOrder(orderNumber) {
    return Order.findOne({ orderNumber }).lean();
}