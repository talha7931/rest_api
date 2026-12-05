module.exports = (error, _req, res, _next) => {
  if (error.type === 'entity.parse.failed' || error instanceof SyntaxError && error.status === 400 && 'body' in error) {
    return res.status(400).json({ success: false, error: { message: 'Invalid JSON request body' } });
  }
  if (error.name === 'ValidationError' || error.name === 'CastError') {
    const details = error.errors ? Object.values(error.errors).map((item) => item.message) : [error.message];
    return res.status(400).json({ success: false, error: { message: 'Product validation failed', details } });
  }
  if (error.code === 11000) return res.status(409).json({ success: false, error: { message: 'A product with conflicting data already exists' } });
  if (error.name === 'MongoServerSelectionError' || error.name === 'MongooseServerSelectionError' || error.name === 'MongoNetworkError') {
    return res.status(503).json({ success: false, error: { message: 'Database is temporarily unavailable' } });
  }
  console.error(error);
  res.status(500).json({ success: false, error: { message: 'Internal server error' } });
};
