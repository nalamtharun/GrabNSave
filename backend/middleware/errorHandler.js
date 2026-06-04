// backend/middleware/errorHandler.js

/**
 * Centralized error handler middleware.
 */
const errorHandler = (err, req, res, next) => {
  console.error("🔥 Error caught by middleware:", err);

  const statusCode = res.statusCode && res.statusCode !== 200 ? res.statusCode : 500;
  
  res.status(statusCode).json({
    message: err.message || "An unexpected server error occurred.",
    stack: process.env.NODE_ENV === "production" ? undefined : err.stack,
  });
};

module.exports = errorHandler;
