// Runs when no route matches
const notFound = (req, res, next) => {
  res.status(404).json({ message: `Route not found: ${req.originalUrl}` });
};

// Catches any error that was not handled inside a controller
const errorHandler = (err, req, res, next) => {
  // Bad JSON body, e.g. a missing comma in Postman
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ message: "Invalid JSON in request body" });
  }

  if (err.type === "entity.too.large") {
    return res.status(413).json({ message: "Request body is too large" });
  }

  const status = err.status || err.statusCode || 500;

  res.status(status).json({
    message: status === 500 ? "Something went wrong on the server" : err.message,
    // Only show details while developing
    ...(process.env.NODE_ENV !== "production" && { error: err.message }),
  });
};

module.exports = { notFound, errorHandler };