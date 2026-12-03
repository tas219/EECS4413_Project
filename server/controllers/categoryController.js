import Category from "../models/Category.js";

//Get all categories
const getAllCategories = async (req, res) => {
    try {
        const categories = await Category.find();
        return res.status(200).json(categories);
    }
    catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

//Get category by id
const getCategoryById = async (req, res) => {
    try {
        const category = await Category.findById(req.params.id);
        if (!category) {
            return res.status(404).json({ message: "Category not found" });
        }
        return res.status(200).json(category);
    }catch (error) {
        return res.status(500).json({ message: error.message });
    }}

    const createCategory = async (req, res) => {
      try {
        const category = await Category.create(req.body);
        return res.status(201).json(category);
      } catch (error) {
        return res.status(400).json({ message: error.message });
      }
    };
    
    //Update a category
    const updateCategory = async (req, res) => {
      try {
        const category = await Category.findByIdAndUpdate(req.params.id, req.body, {
          new: true,
          runValidators: true,
        });
    
        if (!category) {
          return res.status(404).json({ message: "Category not found" });
        }
    
        return res.status(200).json(category);
      } catch (error) {
        return res.status(400).json({ message: error.message });
      }
    };
    
    //Delete a category
    const deleteCategory = async (req, res) => {
      try {
        const category = await Category.findByIdAndDelete(req.params.id);
    
        if (!category) {
          return res.status(404).json({ message: "Category not found" });
        }
    
        return res.status(200).json({ message: "Category deleted successfully" });
      } catch (error) {
        return res.status(500).json({ message: error.message });
      }
    };
    
    export default {
      getAllCategories,
      getCategoryById,
      createCategory,
      updateCategory,
      deleteCategory,
    };
    