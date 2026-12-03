import express from 'express';
import categorycontroller from '../controllers/categoryController.js';
const router = express.Router();

router.get('/categories', categorycontroller.getAllCategories);

router.get('/categories/:id', categorycontroller.getCategoryById);

router.post('/categories', categorycontroller.createCategory);

router.put('/categories/:id', categorycontroller.updateCategory);

router.delete('/categories/:id', categorycontroller.deleteCategory);
export default router;
