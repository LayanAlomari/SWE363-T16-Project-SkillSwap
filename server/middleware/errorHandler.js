const errorHandler = (err, req, res, next) => {
  console.error(err);

  let statusCode = err.statusCode || 500;
  let message = err.message || "Server error";

  if (err.name === "ValidationError") {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((error) => error.message)
      .join(" ");
  } else if (err.name === "CastError") {
    statusCode = 400;
    message = "Invalid ID.";
  } else if (err.code === 11000) {
    statusCode = 409;
    message = "This already exists.";
  }

  res.status(statusCode).json({
    success: false,
    data: null,
    message
  });
};

module.exports = errorHandler;