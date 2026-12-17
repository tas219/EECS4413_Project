import Product from "../models/Product.js";
import User from "../models/User.js";
import Brand from "../models/Brand.js";
import Category from "../models/Category.js";
import Order from "../models/Order.js";

import {
    findSalesOrders,
    findSalesOrder
} from "./orderDAO.js";

const customerFields = [
    "firstName",
    "lastName",
    "email",
    "createdAt",
    "shippingAddress",
    "billingAddress",
    "paymentMethodId"
].join(" ");

// Get dashboard statistics.
export const getDashboardStats = async () => {
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    const start = new Date(today);
    start.setUTCDate(start.getUTCDate() - 6);
    const end = new Date(today);
    end.setUTCDate(end.getUTCDate() + 1);

    const [
        products,
        lowStock,
        customers,
        orders,
        sales,
        dailySales
    ] = await Promise.all([
        Product.countDocuments(),

        Product.countDocuments({
            quantity: { $lt: 10 }
        }),

        User.countDocuments({
            role: "customer"
        }),

        Order.countDocuments(),

        Order.aggregate([
            {
                $match: {
                    status: {
                        $ne: "cancelled"
                    }
                }
            },
            {
                $group: {
                    _id: null,
                    totalSalesCents: {
                        $sum: "$totals.totalCents"
                    }
                }
            }
        ]),
        Order.aggregate([
            { $match: { status: { $ne: "cancelled" }, createdAt: { $gte: start, $lt: end } } },
            { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt", timezone: "UTC" } }, revenueCents: { $sum: "$totals.totalCents" }, orders: { $sum: 1 } } }
        ])
    ]);

    const salesByDay = Array.from({ length: 7 }, (_, index) => {
        const date = new Date(start);
        date.setUTCDate(date.getUTCDate() + index);
        const key = date.toISOString().slice(0, 10);
        const day = dailySales.find(item => item._id === key);
        return { date: key, revenueCents: day?.revenueCents ?? 0, orders: day?.orders ?? 0 };
    });

    return {
        products,
        lowStock,
        customers,
        orders,
        salesByDay,
        totalSalesCents:
            sales[0]?.totalSalesCents ?? 0
    };
};

// Get all products.
export const getProducts = async () => {
    return Product.find()
        .populate("categoryId")
        .populate("brandId")
        .sort({ name: 1 });
};

// Create a product.
export const createProduct = async (data) => {
    return Product.create(data);
};

// Update product inventory.
export const updateStock = async (id, quantity) => {
    return Product.findByIdAndUpdate(
        id,
        {
            $set: { quantity }
        },
        {
            new: true,
            runValidators: true
        }
    );
};

// Get all customer accounts.
export const getCustomers = async () => {
    return User.find({
        role: "customer"
    })
        .select(customerFields)
        .sort({ createdAt: -1 });
};

// Update customer account information.
export const updateCustomer = async (id, data) => {
    const allowedFields = [
        "firstName",
        "lastName",
        "email",
        "shippingAddress",
        "billingAddress",
        "paymentMethodId"
    ];

    const fields = {};

    for (const field of allowedFields) {
        if (data[field] !== undefined) {
            fields[field] = data[field];
        }
    }

    return User.findOneAndUpdate(
        {
            _id: id,
            role: "customer"
        },
        {
            $set: fields
        },
        {
            new: true,
            runValidators: true
        }
    ).select(customerFields);
};

// Get categories and brands.
export const getProductOptions = async () => {
    const [categories, brands] = await Promise.all([
        Category.find(),
        Brand.find()
    ]);

    return {
        categories,
        brands
    };
};

// Validate category and brand.
export const validProductOptions = async (
    categoryId,
    brandId
) => {
    const [category, brand] = await Promise.all([
        Category.exists({
            _id: categoryId
        }),

        Brand.exists({
            _id: brandId
        })
    ]);

    return Boolean(category && brand);
};

// Get sales history with optional filters.
export const getSalesOrders = async ({
    customerId,
    productId,
    from,
    before,
    skip = 0,
    limit = 25
} = {}) => {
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

    const [orders, total] = await Promise.all([
        findSalesOrders({
            customerId,
            productId,
            from,
            before,
            skip,
            limit
        }),

        Order.countDocuments(filter)
    ]);

    return {
        orders,
        total,
        skip,
        limit
    };
};

// Get an individual order by order number.
export const getSalesOrder = async (orderNumber) => {
    return findSalesOrder(orderNumber);
};