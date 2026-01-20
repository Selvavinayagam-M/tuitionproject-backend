const Response = require('../utils/response');

const validate = (schema) => (req, res, next) => {
    // Simple check for now, later we integrate Joi schemas
    next();
};

module.exports = validate;
