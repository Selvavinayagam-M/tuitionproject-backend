const Response = require('../utils/response');
const logger = require('../utils/logger');

const errorHandler = (err, req, res, next) => {
    let error = { ...err };
    error.message = err.message;

    // Log to console for dev
    if (process.env.NODE_ENV === 'development') {
        console.error(err);
    } else {
        logger.error(err.message, { stack: err.stack, path: req.originalUrl, method: req.method });
    }

    // Mongoose bad ObjectId
    if (err.name === 'CastError') {
        const message = `Resource not found with id of ${err.value}`;
        return Response.error(res, message, 404);
    }

    // Mongoose duplicate key
    if (err.code === 11000) {
        const message = 'Duplicate field value entered';
        return Response.error(res, message, 400);
    }

    // Mongoose validation error
    if (err.name === 'ValidationError') {
        const message = Object.values(err.errors).map(val => val.message).join(', ');
        return Response.error(res, message, 400);
    }

    // JWT errors
    if (err.name === 'JsonWebTokenError') {
        return Response.error(res, 'Not authorized, token failed', 401);
    }

    if (err.name === 'TokenExpiredError') {
        return Response.error(res, 'Not authorized, token expired', 401);
    }

    Response.error(res, error.message || 'Server Error', error.statusCode || 500);
};

module.exports = errorHandler;
