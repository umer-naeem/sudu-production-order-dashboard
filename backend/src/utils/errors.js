class AppError extends Error {
  constructor(message, statusCode = 500, details = null) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
    this.name = 'AppError';
  }
}

function notFound(message = 'Resource not found') {
  return new AppError(message, 404);
}

function badRequest(message, details = null) {
  return new AppError(message, 400, details);
}

function unauthorized(message = 'Unauthorized') {
  return new AppError(message, 401);
}

module.exports = { AppError, notFound, badRequest, unauthorized };
