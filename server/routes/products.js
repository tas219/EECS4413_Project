import express from 'express';
import productController from '../controllers/productController.js';
const router = express.Router();


// Get all products
router.get('/products', productController.getAllProducts);

// Search products
router.get('/products/search', productController.searchProducts);

//Get a single product by ID
router.get('/products/:id', productController.getProductById);

//Get products by category
router.get('/products/category/:categoryId', productController.getProductsByCategory);

//Get products by brand
router.get('/products/brand/:brandId', productController.getProductsByBrand);

//Get bestseller products
router.get('/bestsellers', productController.getBestsellerProducts);

//Post a new product
router.post('/products', productController.createProduct);

//Update a product by ID
router.put('/products/:id', productController.updateProduct);

//Delete a product by ID
router.delete('/products/:id', productController.deleteProduct);


export default router;