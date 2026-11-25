const mongoose = require('mongoose');

const Scheema = mongoose.Schema;

// Define the product schema
const productSchema = new Scheema({
    id: { type: Number, required: true },
    name: { type: String, required: true },
    description: { type: String, required: true },
    category: { type: String, required: true },
    brand: { type: String, required: true },
    price: { type: Number, required: true },
    quantity: { type: Number, required: true },
    imageUrl: { type: String, required: true }
})

// Create a model from the schema and export it
const Product = mongoose.model('Product', productSchema);
module.exports = Product;