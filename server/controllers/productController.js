import Product from '../models/Product.js';
import Brand from '../models/Brand.js';
import mongoose from 'mongoose';
import { shopEvents, EVENTS } from '../events/shopEvents.js';

// Replaces brandId / categoryId (plain ids) with { _id, name } in responses.
const populateFields = [
    { path: 'brandId', select: 'name' },
    { path: 'categoryId', select: 'name' }
];

//get all products
const getAllProducts = async (req, res) => {
    try {
        const products = await Product.find().populate(populateFields);
        res.json(products);
    } catch (error) {
        console.error('Error fetching products:', error);
        res.status(500).json({ error: error.message });
    }
};

//get product by id
const getProductById = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ error: 'Invalid product ID' });
        }
        
        const product = await Product.findById(req.params.id).populate(populateFields);
        if (!product) {
            return res.status(404).json({ error: 'Product not found' });
        }
        res.json(product);
    } catch (error) {
        console.error('Error fetching product:', error);
        res.status(500).json({ error: error.message });
    }
};

//get product by category
const getProductsByCategory = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.categoryId)) {
            return res.status(400).json({ error: 'Invalid category ID' });
        }
        const products = await Product.find({ categoryId: req.params.categoryId }).populate(populateFields);
        res.json(products);
    } catch (error) {
        console.error('Error fetching products by category:', error);
        res.status(500).json({ error: error.message });
    }
};

//get product by brand
const getProductsByBrand = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.brandId)) {
            return res.status(400).json({ error: 'Invalid brand ID' });
        }
        const products = await Product.find({ brandId: req.params.brandId }).populate(populateFields);
        res.json(products);
    } catch (error) { 
        console.error('Error fetching products by brand:', error);
        res.status(500).json({ error: error.message });
    }
};

//get all bestseller products
const getBestsellerProducts = async (req, res) => {
    try {
        const products = await Product.find({ bestseller: true }).populate(populateFields);
        res.json(products);
    } catch (error) {
        console.error('Error fetching bestseller products:', error);
        res.status(500).json({ error: error.message });
    }
};

//search products by keyword (name, description, or brand name)
const searchProducts = async (req, res) => {
    try {
        const { keyword } = req.query;
        const brandIds = await Brand.find({ name: { $regex: keyword, $options: 'i' } }).select('_id');
        const products = await Product.find({
            $or: [
                { name: { $regex: keyword, $options: 'i' } },
                { description: { $regex: keyword, $options: 'i' } },
                { brandId: { $in: brandIds.map((brand) => brand._id) } }
            ]
        }).populate(populateFields);
        res.json(products);
    } catch (error) {
        console.error('Error searching products:', error);
        res.status(500).json({ error: error.message });
    }
};

//create a new product
const createProduct = async (req, res) => {
    try {
        const product = await Product.create(req.body);
        // populate after saving so the response has the same shape as the GET routes
        await product.populate(populateFields);
        shopEvents.emit(EVENTS.PRODUCT_CREATED, { _id: product._id, name: product.name });
        res.status(201).json(product);
    } catch (error) {
        console.error('Error creating product:', error);
        res.status(500).json({ error: error.message });
    }
};

//update a product by id
const updateProduct = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ error: 'Invalid product ID' });
        }
        const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true })
            .populate(populateFields);
        if (!product) {
            return res.status(404).json({ error: 'Product not found' });
        }
        res.json(product);
    } catch (error) {
        console.error('Error updating product:', error);
        res.status(500).json({ error: error.message });
    }
};

//delete a product by id
const deleteProduct = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ error: 'Invalid product ID' });
        }
        const product = await Product.findByIdAndDelete(req.params.id);
        if (!product) {
            return res.status(404).json({ error: 'Product not found' });
        }
        res.json({ message: 'Product deleted successfully' });
    } catch (error) {
        console.error('Error deleting product:', error);
        res.status(500).json({ error: error.message });
    }
};

export default {
    getAllProducts,
    getProductById,
    getProductsByCategory,
    getProductsByBrand,
    getBestsellerProducts,
    searchProducts,
    createProduct,
    updateProduct,
    deleteProduct
};