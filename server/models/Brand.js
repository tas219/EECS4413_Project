import mongoose from 'mongoose';

const Scheema = mongoose.Schema;

// Define the brand schema
const brandSchema = new Scheema({
    name: { type: String, required: true }
})

// Create a model from the schema and export it
const Brand = mongoose.model('Brand', brandSchema);
export default Brand;