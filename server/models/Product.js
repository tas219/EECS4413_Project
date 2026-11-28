import mongoose from 'mongoose';

const Scheema = mongoose.Schema;

// Define the product schema
const productSchema = new Scheema({
    id: { type: mongoose.Schema.Types.ObjectId,
    auto: true, required: true },
    name: { type: String, required: true },
    description: { type: String, required: true },
    bestseller: { type: Boolean, required: true, default: false },
    categoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
    brandId: { type: mongoose.Schema.Types.ObjectId, ref: 'Brand', required: true },
    price: { type: Number, required: true },
    quantity: { type: Number, required: true },
    imageUrl: { type: String, required: true }
})

// Create a model from the schema and export it
const Product = mongoose.model('Product', productSchema);
export default Product;