import express from 'express';
import Brand from '../models/Brand';
import brandController from '../controllers/brandController.js';

const router = express.Router();

router.get('/brands', brandController.getAllBrands);

router.get('/brands/:id', brandController.getBrandById);

router.post('/brands', brandController.createBrand);

router.put('/brands/:id', brandController.updateBrand);

router.delete('/brands/:id', brandController.deleteBrand);

export default router;
