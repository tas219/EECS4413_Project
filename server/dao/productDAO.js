import Product from "../models/Product.js";
import Brand from "../models/Brand.js";

// Replaces brandId / categoryId (plain ids) with { _id, name } in results
const populateFields = [
    { path: "brandId", select: "name" },
    { path: "categoryId", select: "name" }
];

// Treat the keyword as plain text
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Get all products
export const findAll = () => {
    return Product.find().populate(populateFields);
};

// Find a product by its id
export const findById = (id) => {
    return Product.findById(id).populate(populateFields);
};

// Get all products in a category
export const findByCategory = (categoryId) => {
    return Product.find({ categoryId }).populate(populateFields);
};

// Get all products from a brand
export const findByBrand = (brandId) => {
    return Product.find({ brandId }).populate(populateFields);
};

// Get all bestseller products
export const findBestsellers = () => {
    return Product.find({ bestseller: true }).populate(populateFields);
};

// Search by keyword in the product name, description or brand name
export const search = async (keyword) => {
    const pattern = new RegExp(escapeRegex(keyword), "i");

    const brands = await Brand.find({ name: pattern }).select("_id");

    return Product.find({
        $or: [
            { name: pattern },
            { description: pattern },
            { brandId: { $in: brands.map((brand) => brand._id) } }
        ]
    }).populate(populateFields);
};

// Get only the stock quantity of a product (or null if it doesn't exist)
export const findQuantityById = (id) => {
    return Product.findById(id).select("quantity").lean();
};

// Create a product
export const create = async (data) => {
    const product = await Product.create(data);
    await product.populate(populateFields);
    return product;
};

// Update a product
export const update = (id, data) => {
    return Product.findByIdAndUpdate(id, data, {
        new: true,
        runValidators: true
    }).populate(populateFields);
};

// Delete a product. Resolves to the deleted product, or null if not found
export const remove = (id) => {
    return Product.findByIdAndDelete(id);
};
