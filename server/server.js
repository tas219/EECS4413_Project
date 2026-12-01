import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import brandRouter from './routes/brand.js';
import categoryRouter from './routes/category.js';
import productsRouter from './routes/products.js';

const app = express();

// Middleware to parse JSON requests
app.use(express.json());

app.use((req, res, next) => {
    console.log(req.path, req.method);
    next();
});

// Connect to MongoDB
mongoose.connect(process.env.MONG_URI).then(() => {
    console.log('Connected to database');
    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
    });
}).catch((err) => {
    console.error('Error connecting to MongoDB:', err);
});

//routes
app.use('/api', brandRouter);
app.use('/api', categoryRouter);
app.use('/api', productsRouter);
