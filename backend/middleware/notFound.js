// 404 handler for unknown routes. Structured JSON, no stack trace.
function notFound(req, res, next) {
  res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}` });
}

module.exports = notFound;
