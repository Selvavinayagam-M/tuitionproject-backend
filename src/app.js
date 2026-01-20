const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const mongoSanitize = require('express-mongo-sanitize');
const xss = require('xss-clean');
const hpp = require('hpp');
const rateLimit = require('express-rate-limit');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const errorHandler = require('./middlewares/error.middleware');
const routes = require('./routes');
const mongoose = require('mongoose');

const app = express();

// Body Parser
app.use(express.json());

// Cookie Parser
app.use(cookieParser());

// Dev logging middleware
if (process.env.NODE_ENV === 'development') {
    app.use(morgan('dev'));
}

// Security Middleware
app.use(helmet());
app.use(mongoSanitize());
app.use(xss());
app.use(hpp());

// Rate Limiting
const limiter = rateLimit({
    windowMs: 10 * 60 * 1000, // 10 mins
    max: 100
});
app.use('/api', limiter);

// CORS
app.use(cors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    credentials: true
}));

// Mount Routes
app.use('/api/v1', routes);

app.get('/', (req, res) => {
    res.send('API is running...');
});

app.get('/test-db', async (req, res) => {
    try {
        const TestSchema = new mongoose.Schema({ name: String, date: { type: Date, default: Date.now } });
        const TestModel = mongoose.models.Test || mongoose.model('Test', TestSchema);
        const doc = await TestModel.create({ name: 'Test Document from API' });
        res.json({ success: true, message: 'Document saved to MongoDB Atlas', data: doc });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Error Handler
app.use(errorHandler);

module.exports = app;
