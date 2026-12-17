import Order from "../models/Order.js";
import mongoose from "mongoose";
import * as adminDAO from "../dao/adminDAO.js";
import Product from "../models/Product.js";
import { shopEvents, EVENTS } from "../events/shopEvents.js";

const provinces = new Set([
    "AB", "BC", "MB", "NB", "NL", "NS", "NT",
    "NU", "ON", "PE", "QC", "SK", "YT"
]);

const paymentMethods = new Set([
    "payment_approved",
    "payment_declined"
]);

const addressFields = [
    "address",
    "city",
    "province",
    "postalCode",
    "phone"
];

// Validate non-empty strings.
const isNonBlankString = value => {
    return (
        typeof value === "string" &&
        value.trim().length > 0
    );
};

// Validate and normalize an address.
const parseAddress = value => {
    if (
        !value ||
        typeof value !== "object" ||
        Array.isArray(value)
    ) {
        return null;
    }

    if (
        !addressFields.every(
            field => isNonBlankString(value[field])
        )
    ) {
        return null;
    }

    const province =
        value.province.trim().toUpperCase();

    const postalCode =
        value.postalCode
            .replace(/\s/g, "")
            .toUpperCase();

    if (
        !provinces.has(province) ||
        !/^[A-Z]\d[A-Z]\d[A-Z]\d$/.test(postalCode)
    ) {
        return null;
    }

    return {
        address: value.address.trim(),
        city: value.city.trim(),
        province,
        postalCode:
            `${postalCode.slice(0, 3)} ${postalCode.slice(3)}`,
        phone: value.phone.trim()
    };
};

// Validate dates in YYYY-MM-DD format.
const parseDate = value => {
    if (
        typeof value !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(value)
    ) {
        return null;
    }

    const date = new Date(
        `${value}T00:00:00.000Z`
    );

    if (
        Number.isNaN(date.getTime()) ||
        date.toISOString().slice(0, 10) !== value
    ) {
        return null;
    }

    return date;
};

// Error handling.
const handleError = (res, error) => {
    if (error.code === 11000) {
        return res.status(409).json({
            message:
                "A record with this information already exists."
        });
    }

    if (
        error.name === "ValidationError" ||
        error.name === "CastError"
    ) {
        return res.status(400).json({
            message: "Invalid information provided."
        });
    }

    console.error(error);

    return res.status(500).json({
        message:
            "An unexpected server error occurred."
    });
};

// Get dashboard statistics.
export const getDashboard = async (req, res) => {
    try {
        const stats =
            await adminDAO.getDashboardStats();

        return res.json(stats);

    } catch (error) {
        return handleError(res, error);
    }
};

// Get all products.
export const getProducts = async (req, res) => {
    try {
        const products =
            await adminDAO.getProducts();

        return res.json(products);

    } catch (error) {
        return handleError(res, error);
    }
};

// Get categories and brands.
export const getProductOptions = async (req, res) => {
    try {
        const options =
            await adminDAO.getProductOptions();

        return res.json(options);

    } catch (error) {
        return handleError(res, error);
    }
};

// Add a new product or edit an existing product.
export const addProduct = async (req, res) => {
    try {
        const {
            name,
            description,
            price,
            quantity,
            categoryId,
            brandId,
            imageUrl,
            bestseller
        } = req.body ?? {};

        if (
            ![
                name,
                description,
                imageUrl
            ].every(isNonBlankString) ||
            !mongoose.isValidObjectId(categoryId) ||
            !mongoose.isValidObjectId(brandId) ||
            !Number.isFinite(price) ||
            price < 0 ||
            !Number.isSafeInteger(quantity) ||
            quantity < 0
        ) {
            return res.status(400).json({
                message:
                    "Please provide valid product information."
            });
        }

        const validOptions =
            await adminDAO.validProductOptions(
                categoryId,
                brandId
            );

        if (!validOptions) {
            return res.status(400).json({
                message: "Invalid category or brand."
            });
        }

        const fields = {
            name: name.trim(),
            description: description.trim(),
            price,
            quantity,
            categoryId,
            brandId,
            imageUrl: imageUrl.trim(),
            bestseller: bestseller === true
        };

        // Edit an existing product when an ID is provided.
        if (req.params.id) {
            if (!mongoose.isValidObjectId(req.params.id)) {
                return res.status(400).json({
                    message: "Invalid product ID."
                });
            }

            const previous = await Product.findById(
                req.params.id
            );

            if (!previous) {
                return res.status(404).json({
                    message: "Product not found."
                });
            }

            const product = await Product.findByIdAndUpdate(
                req.params.id,
                { $set: fields },
                {
                    new: true,
                    runValidators: true
                }
            );

            if (!product) {
                return res.status(404).json({
                    message: "Product not found."
                });
            }

            // Notify customers if the product is restocked.
            if (previous.quantity === 0 && quantity > 0) {
                shopEvents.emit(
                    EVENTS.PRODUCT_RESTOCKED,
                    {
                        _id: product._id,
                        name: product.name
                    }
                );
            }

            return res.json(product);
        }

        // Create a new product when no ID is provided.
        const product =
            await adminDAO.createProduct(fields);

        shopEvents.emit(
            EVENTS.PRODUCT_CREATED,
            {
                _id: product._id,
                name: product.name
            }
        );

        return res.status(201).json(product);

    } catch (error) {
        return handleError(res, error);
    }
};

// Update inventory quantity.
export const updateStock = async (req, res) => {
    try {
        const { id } = req.params;
        const { quantity } = req.body ?? {};

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid product ID."
            });
        }

        if (
            !Number.isSafeInteger(quantity) ||
            quantity < 0
        ) {
            return res.status(400).json({
                message:
                    "Quantity must be a non-negative integer."
            });
        }

        const previous = await Product.findById(id)
            .select("quantity")
            .lean();

        const product = await adminDAO.updateStock(
            id,
            quantity
        );

        if (!product) {
            return res.status(404).json({
                message: "Product not found."
            });
        }

        if (
            previous &&
            previous.quantity === 0 &&
            quantity > 0
        ) {
            shopEvents.emit(
                EVENTS.PRODUCT_RESTOCKED,
                {
                    _id: product._id,
                    name: product.name
                }
            );
        }

        return res.json(product);

    } catch (error) {
        return handleError(res, error);
    }
};

// Get all customer accounts.
export const getCustomers = async (req, res) => {
    try {
        const customers =
            await adminDAO.getCustomers();

        return res.json(customers);

    } catch (error) {
        return handleError(res, error);
    }
};

// Update customer account information.
export const updateCustomer = async (req, res) => {
    try {
        const { id } = req.params;
        const body = req.body ?? {};

        const {
            firstName,
            lastName,
            email
        } = body;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid customer ID."
            });
        }

        if (
            ![
                firstName,
                lastName,
                email
            ].every(isNonBlankString) ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
                email.trim()
            )
        ) {
            return res.status(400).json({
                message:
                    "Please provide valid customer information."
            });
        }

        const fields = {
            firstName: firstName.trim(),
            lastName: lastName.trim(),
            email: email.trim().toLowerCase()
        };

        // Validate and update customer addresses.
        for (const [key, label] of [
            ["shippingAddress", "shipping"],
            ["billingAddress", "billing"]
        ]) {
            if (body[key] === undefined) {
                continue;
            }

            const address = parseAddress(body[key]);

            if (!address) {
                return res.status(400).json({
                    message:
                        `Please provide a valid ${label} address.`
                });
            }

            fields[key] = address;
        }

        // Validate and update saved payment method.
        if (body.paymentMethodId !== undefined) {
            if (
                !paymentMethods.has(
                    body.paymentMethodId
                )
            ) {
                return res.status(400).json({
                    message: "Invalid payment method."
                });
            }

            fields.paymentMethodId =
                body.paymentMethodId;
        }

        const customer =
            await adminDAO.updateCustomer(
                id,
                fields
            );

        if (!customer) {
            return res.status(404).json({
                message: "Customer not found."
            });
        }

        return res.json(customer);

    } catch (error) {
        return handleError(res, error);
    }
};

// Get administrator sales history.
export const getSalesOrders = async (req, res) => {
    try {
        const {
            customerId,
            productId,
            from,
            to,
            skip = "0",
            limit = "25"
        } = req.query;

        // Validate optional customer filter.
        if (
            customerId !== undefined &&
            (
                typeof customerId !== "string" ||
                !mongoose.isValidObjectId(customerId)
            )
        ) {
            return res.status(400).json({
                message: "Invalid customer ID."
            });
        }

        // Validate optional product filter.
        if (
            productId !== undefined &&
            (
                typeof productId !== "string" ||
                !mongoose.isValidObjectId(productId)
            )
        ) {
            return res.status(400).json({
                message: "Invalid product ID."
            });
        }

        // Validate pagination parameters.
        if (
            typeof skip !== "string" ||
            typeof limit !== "string" ||
            !/^\d+$/.test(skip) ||
            !/^\d+$/.test(limit)
        ) {
            return res.status(400).json({
                message: "Invalid pagination parameters."
            });
        }

        const skipValue = Number(skip);
        const limitValue = Number(limit);

        if (
            !Number.isSafeInteger(skipValue) ||
            skipValue < 0 ||
            !Number.isSafeInteger(limitValue) ||
            limitValue < 1 ||
            limitValue > 100
        ) {
            return res.status(400).json({
                message: "Invalid pagination parameters."
            });
        }

        const filters = {
            skip: skipValue,
            limit: limitValue
        };

        if (customerId) {
            filters.customerId = customerId;
        }

        if (productId) {
            filters.productId = productId;
        }

        // Validate the starting date.
        if (from !== undefined) {
            const startDate = parseDate(from);

            if (!startDate) {
                return res.status(400).json({
                    message: "Invalid start date."
                });
            }

            filters.from = startDate;
        }

        // Validate the ending date.
        if (to !== undefined) {
            const endDate = parseDate(to);

            if (!endDate) {
                return res.status(400).json({
                    message: "Invalid end date."
                });
            }

            if (
                filters.from &&
                filters.from > endDate
            ) {
                return res.status(400).json({
                    message:
                        "The end date must not be before the start date."
                });
            }

            // Include the entire selected ending date.
            endDate.setUTCDate(
                endDate.getUTCDate() + 1
            );

            filters.before = endDate;
        }

        const result =
            await adminDAO.getSalesOrders(filters);

        return res.json(result);

    } catch (error) {
        return handleError(res, error);
    }
};

// Get individual sales order details.
export const getSalesOrder = async (req, res) => {
    try {
        const { orderNumber } = req.params;

        if (!isNonBlankString(orderNumber)) {
            return res.status(400).json({
                message: "Invalid order number."
            });
        }

        const order = await adminDAO.getSalesOrder(
            orderNumber.trim()
        );

        if (!order) {
            return res.status(404).json({
                message: "Order not found."
            });
        }

        return res.json({ order });

    } catch (error) {
        return handleError(res, error);
    }
};

// Update the status of an existing order.
export const updateOrderStatus = async (req, res) => {
    try {
        const { orderNumber } = req.params;
        const { status } = req.body ?? {};

        const validStatuses = [
            "placed",
            "shipped",
            "delivered",
            "cancelled"
        ];

        if (!isNonBlankString(orderNumber)) {
            return res.status(400).json({
                message: "Invalid order number."
            });
        }

        if (!validStatuses.includes(status)) {
            return res.status(400).json({
                message: "Invalid order status."
            });
        }

        const order = await Order.findOneAndUpdate(
            {
                orderNumber: orderNumber.trim()
            },
            {
                $set: { status }
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!order) {
            return res.status(404).json({
                message: "Order not found."
            });
        }

        return res.json(order);

    } catch (error) {
        return handleError(res, error);
    }
};
