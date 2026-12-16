import 'dotenv/config';

import express from 'express';
import mongoose from 'mongoose';

import brandRouter from './routes/brand.js';
import categoryRouter from './routes/category.js';
import productsRouter from './routes/products.js';
import authRouter from './routes/authRoutes.js';
import adminRouter from './routes/adminRoutes.js';
import orderRouter from './routes/orderRoutes.js';
import reviewRouter from './routes/reviewRoutes.js';
import newsletterRouter from './routes/newsletterRoutes.js';
import './observers/newsletterObserver.js';

const app = express();

if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is missing');
}

app.use(express.json());

app.use((req, res, next) => {
    console.log(req.path, req.method);
    next();
});

app.use('/api', brandRouter);
app.use('/api', categoryRouter);
app.use('/api', productsRouter);
app.use('/api/auth', authRouter);
app.use('/api/admin', adminRouter);
app.use('/api/orders', orderRouter);
app.use('/api', reviewRouter);
app.use('/api/newsletter', newsletterRouter);

mongoose.connect(process.env.MONG_URI).then(() => {
    console.log('Connected to database');
    const PORT = process.env.PORT || 5001;

    app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
    });
}).catch(err => {
    console.error('Error connecting to MongoDB:', err);
});