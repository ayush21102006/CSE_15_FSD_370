function notFound(req, res) {
  return res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}` });
}

function errorHandler(error, req, res, next) { // eslint-disable-line no-unused-vars
  console.error(error);
  if (error.name === 'ValidationError') {
    const errors = Object.values(error.errors).map((item) => item.message);
    return res.status(400).json({ success: false, message: 'Validation failed.', errors });
  }
  if (error.name === 'CastError') return res.status(400).json({ success: false, message: 'Invalid identifier or value.' });
  if (error.type === 'entity.parse.failed') return res.status(400).json({ success: false, message: 'Request body must contain valid JSON.' });
  return res.status(500).json({ success: false, message: 'Internal server error.' });
}

module.exports = { notFound, errorHandler };
