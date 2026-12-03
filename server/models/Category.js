import mongoose from 'mongoose';

const Scheema = mongoose.Schema;

// Define the category schema
const categorySchema = new Scheema({
    name: { type: String, required: true }
})

// Create a model from the schema and export it
const Category = mongoose.model('Category', categorySchema);
export default Category;