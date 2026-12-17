import mongoose from 'mongoose';
import * as productDAO from '../dao/productDAO.js';
import { shopEvents, EVENTS } from '../events/shopEvents.js';

//get all products
const getAllProducts = async (req, res) => {
    try {
        const products = await productDAO.findAll();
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

        const product = await productDAO.findById(req.params.id);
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
        const products = await productDAO.findByCategory(req.params.categoryId);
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
        const products = await productDAO.findByBrand(req.params.brandId);
        res.json(products);
    } catch (error) {
        console.error('Error fetching products by brand:', error);
        res.status(500).json({ error: error.message });
    }
};

//get all bestseller products
const getBestsellerProducts = async (req, res) => {
    try {
        const products = await productDAO.findBestsellers();
        res.json(products);
    } catch (error) {
        console.error('Error fetching bestseller products:', error);
        res.status(500).json({ error: error.message });
    }
};

//search products by keyword (name, description, or brand name)
const searchProducts = async (req, res) => {
    try {
        const keyword =
            typeof req.query.keyword === 'string' ? req.query.keyword.trim() : '';

        if (!keyword) {
            return res.status(400).json({ error: 'A search keyword is required' });
        }

        const products = await productDAO.search(keyword);
        res.json(products);
    } catch (error) {
        console.error('Error searching products:', error);
        res.status(500).json({ error: error.message });
    }
};

//create a new product
const createProduct = async (req, res) => {
    try {
        const product = await productDAO.create(req.body);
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
        const product = await productDAO.update(req.params.id, req.body);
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
        const product = await productDAO.remove(req.params.id);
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