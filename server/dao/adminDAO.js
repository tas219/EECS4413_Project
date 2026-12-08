
import Product from "../models/Product.js";
import User from "../models/User.js";
import Brand from "../models/Brand.js";
import Category from "../models/Category.js";

// Get dashboard statistics
export const getDashboardStats = async () => {
    const [products, lowStock, customers] = await Promise.all([
        Product.countDocuments(),
        Product.countDocuments({ quantity: { $lt: 10 } }),
        User.countDocuments({ role: "customer" })
    ]);

    return { products, lowStock, customers };
};

// Get all products
export const getProducts = async () => {
    return Product.find()
        .populate("categoryId")
        .populate("brandId")
        .sort({ name: 1 });
};

// Create a product
export const createProduct = async (data) => {
    return Product.create(data);
};

// Update inventory
export const updateStock = async (id, quantity) => {
    return Product.findByIdAndUpdate(
        id,
        { $set: { quantity } },
        { new: true, runValidators: true }
    );
};

// Get all customers
export const getCustomers = async () => {
    return User.find({ role: "customer" })
        .select("firstName lastName email createdAt")
        .sort({ createdAt: -1 });
};

// Update customer information
export const updateCustomer = async (id, data) => {
    return User.findOneAndUpdate(
        { _id: id, role: "customer" },
        { $set: data },
        { new: true, runValidators: true }
    ).select("firstName lastName email createdAt");
};

// Get categories and brands
export const getProductOptions = async () => {
    const [categories, brands] = await Promise.all([
        Category.find(),
        Brand.find()
    ]);

    return { categories, brands };
};

// Validate category and brand
export const validProductOptions = async (categoryId, brandId) => {
    const [category, brand] = await Promise.all([
        Category.exists({ _id: categoryId }),
        Brand.exists({ _id: brandId })
    ]);

    return Boolean(category && brand);
};
