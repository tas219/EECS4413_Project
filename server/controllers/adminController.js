
import mongoose from "mongoose";
import * as adminDAO from "../dao/adminDAO.js";

// Error handling
const handleError = (res, error) => {
    if (error.code === 11000) {
        return res.status(409).json({
            message: "A record with this information already exists."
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
        message: "An unexpected server error occurred."
    });
};

// Get dashboard statistics
export const getDashboard = async (req, res) => {
    try {
        const stats = await adminDAO.getDashboardStats();
        res.json(stats);
    } catch (error) {
        handleError(res, error);
    }
};

// Get all products
export const getProducts = async (req, res) => {
    try {
        const products = await adminDAO.getProducts();
        res.json(products);
    } catch (error) {
        handleError(res, error);
    }
};

// Get categories and brands
export const getProductOptions = async (req, res) => {
    try {
        const options = await adminDAO.getProductOptions();
        res.json(options);
    } catch (error) {
        handleError(res, error);
    }
};

// Add a new product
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
        } = req.body;

        if (
            ![name, description, imageUrl].every(
                value => typeof value === "string" && value.trim()
            ) ||
            !mongoose.isValidObjectId(categoryId) ||
            !mongoose.isValidObjectId(brandId) ||
            !Number.isFinite(price) ||
            price < 0 ||
            !Number.isInteger(quantity) ||
            quantity < 0
        ) {
            return res.status(400).json({
                message: "Please provide valid product information."
            });
        }

        if (!(await adminDAO.validProductOptions(categoryId, brandId))) {
            return res.status(400).json({
                message: "Invalid category or brand."
            });
        }

        const product = await adminDAO.createProduct({
            name: name.trim(),
            description: description.trim(),
            price,
            quantity,
            categoryId,
            brandId,
            imageUrl: imageUrl.trim(),
            bestseller: bestseller === true
        });

        res.status(201).json(product);

    } catch (error) {
        handleError(res, error);
    }
};

// Update inventory quantity
export const updateStock = async (req, res) => {
    try {
        const { quantity } = req.body;

        if (!Number.isInteger(quantity) || quantity < 0) {
            return res.status(400).json({
                message: "Quantity must be a non-negative integer."
            });
        }

        const product = await adminDAO.updateStock(
            req.params.id,
            quantity
        );

        if (!product) {
            return res.status(404).json({
                message: "Product not found."
            });
        }

        res.json(product);

    } catch (error) {
        handleError(res, error);
    }
};

// Get all customers
export const getCustomers = async (req, res) => {
    try {
        const customers = await adminDAO.getCustomers();
        res.json(customers);
    } catch (error) {
        handleError(res, error);
    }
};

// Update customer information
export const updateCustomer = async (req, res) => {
    try {
        const { firstName, lastName, email } = req.body;

        if (
            ![firstName, lastName, email].every(
                value => typeof value === "string" && value.trim()
            ) ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
        ) {
            return res.status(400).json({
                message: "Please provide valid customer information."
            });
        }

        const customer = await adminDAO.updateCustomer(
            req.params.id,
            {
                firstName: firstName.trim(),
                lastName: lastName.trim(),
                email: email.trim().toLowerCase()
            }
        );

        if (!customer) {
            return res.status(404).json({
                message: "Customer not found."
            });
        }

        res.json(customer);

    } catch (error) {
        handleError(res, error);
    }
};
