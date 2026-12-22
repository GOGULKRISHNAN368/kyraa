const errorHandler = (err, req, res, next) => {
  console.error(`[Error] ${req.method} ${req.originalUrl}: ${err.name || 'Error'} ${err.message || 'Request failed'}`);

  if (err.code === 'LIMIT_FILE_SIZE') return res.status(413).json({ success: false, message: 'Image is too large. Check the upload size limit.', error: 'Image is too large. Check the upload size limit.', field: 'image' });
  if (err.code === 'LIMIT_UNEXPECTED_FILE') return res.status(400).json({ success: false, message: 'Unexpected upload field. Check the selected image slots.', error: 'Unexpected upload field. Check the selected image slots.', field: err.field });
  if (err.statusCode === 415) return res.status(415).json({ success: false, message: err.message, error: err.message, field: err.field || 'image' });

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((val) => val.message);
    return res.status(400).json({
      success: false,
      message: messages[0] || 'Validation Error',
      error: 'Validation Error',
      details: messages,
      field: Object.keys(err.errors)[0]
    });
  }

  // Mongoose duplicate key error (code 11000)
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    return res.status(409).json({
      success: false,
      message: `Duplicate field value entered: ${field} already exists.`,
      error: `Duplicate field value entered: ${field} already exists.`,
      field
    });
  }

  // CastError (invalid ObjectId)
  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      error: `Resource not found with id of ${err.value}`
    });
  }

  const statusCode = err.statusCode || (res.statusCode === 200 ? 500 : res.statusCode);
  res.status(statusCode).json({
    success: false,
    message: err.message || 'Internal Server Error',
    error: err.message || 'Internal Server Error',
    field: err.field,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
};

module.exports = errorHandler;

