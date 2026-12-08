import 'dotenv/config';

import express from 'express';
import mongoose from 'mongoose';

import brandRouter from './routes/brand.js';
import categoryRouter from './routes/category.js';
import productsRouter from './routes/products.js';
import authRouter from './routes/authRoutes.js';
import adminRouter from './routes/adminRoutes.js'; 

const app = express();

// Check JWT secret
if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is missing");
}

// Middleware to parse JSON requests
app.use(express.json());

app.use((req, res, next) => {
    console.log(req.path, req.method);
    next();
});

// Routes
app.use('/api', brandRouter);
app.use('/api', categoryRouter);
app.use('/api', productsRouter);
app.use('/api/auth', authRouter);
app.use('/api/admin', adminRouter);

// Connect to MongoDB
mongoose.connect(process.env.MONG_URI).then(() => {
    console.log('Connected to database');
    const PORT = process.env.PORT || 5001;
    app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
    });
}).catch((err) => {
    console.error('Error connecting to MongoDB:', err);
});

