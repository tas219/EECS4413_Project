import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';

const app = express();

// Connect to MongoDB
mongoose.connect(process.env.MONG_URI).then(() => {
    console.log('Connected to database');
    const PORT = process.env.PORT || 3000;
    app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
    });
}).catch((err) => {
    console.error('Error connecting to MongoDB:', err);
});

app.get('/', (req, res) => {
    res.send('Hello, World!');
});
