const AppError = require('../utils/appError');

const validate = (schema, source = 'body') => (req, res, next) => {
  const result = schema.safeParse(req[source]);

  if (!result.success) {
    // Zod v4 mein property ka naam "issues" hai (v3 mein "errors" tha)
    // "issues" hamesha exist karta hai dono versions mein, isliye ye safe hai
    const errors = result.error.issues.map((err) => ({
      field: err.path.join('.'),
      message: err.message,
    }));

    return next(new AppError('Validation failed', 400, errors));
  }

  req[source] = result.data;
  next();
};

module.exports = validate;