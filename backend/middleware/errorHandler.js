// Global error handler, registered last.
// Maps raw Mongoose / Mongo errors to meaningful JSON with no stack trace.
function errorHandler(err, req, res, next) {
  // Mongoose validation error -> 400 with a list of messages
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ success: false, message: 'Validation failed', errors: messages });
  }

  // Duplicate key (e.g. email already registered) -> 409
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {}).join(', ') || 'field';
    return res.status(409).json({ success: false, message: `Duplicate value for ${field}` });
  }

  // Invalid ObjectId (CastError) -> 400
  if (err.name === 'CastError') {
    return res.status(400).json({ success: false, message: `Invalid ${err.path}: ${err.value}` });
  }

  // Fallback -> 500
  const status = err.statusCode || 500;
  console.error('[ERROR]', err.message);
  return res.status(status).json({ success: false, message: err.message || 'Internal server error' });
}

module.exports = errorHandler;
