import express from 'express';
import Product from '../models/Product.js';
const router = express.Router();


// Get all products
router.get('/products', (req, res) => {
    // Logic to fetch products from the database
    res.json({ message: 'List of products' });
});

//Get a single product by ID
router.get('/products/:id', (req, res) => {
    const productId = req.params.id;
    // Logic to fetch a single product by ID from the database
    res.json({ message: `Details of product with ID: ${productId}` });
});

//Post a new product
router.post('/products', async (req, res) => {
    const { id, name, description, categoryId, brandId, price, quantity, imageUrl } = req.body;

    try{
        const product = await Product.create({
            id,
            name,
            description,
            categoryId,
            brandId,
            price,
            quantity,
            imageUrl
        });
        res.status(200).json(product);
    }
    catch (error) {
        console.error('Error creating product:', error);
        res.status(500).json({ error: error.message });
    }
});

//Update an entire product by ID
router.put('/products/:id', (req, res) => {
    const productId = req.params.id;    
const updatedProduct = req.body;
    // Logic to update a product by ID in the database
    res.json({ message: `Product with ID: ${productId} updated`, product: updatedProduct });
});

//Update a product partially by ID
router.patch('/products/:id', (req, res) => {
    const productId = req.params.id;
    const updatedFields = req.body;
    // Logic to partially update a product by ID in the database
    res.json({ message: `Product with ID: ${productId} partially updated`, updatedFields });
});

//Delete a product by ID
router.delete('/products/:id', (req, res) => {
    const productId = req.params.id;
    // Logic to delete a product by ID from the database
    res.json({ message: `Product with ID: ${productId} deleted` });
});

export default router;