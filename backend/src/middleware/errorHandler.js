export function errorHandler(error, _request, response, _next) {
  let statusCode = Number.isInteger(error.statusCode) ? error.statusCode : 500;
  let message = error.message || 'An unexpected error occurred.';
  let details;

  if (error.type === 'entity.too.large') {
    statusCode = 413;
    message = 'Request body is too large.';
  } else if (error.type === 'entity.parse.failed') {
    statusCode = 400;
    message = 'Request body contains malformed JSON.';
  } else if (error.name === 'ZodError') {
    statusCode = 400;
    message = 'Request validation failed.';
    details = error.issues?.map(({ path, message: issueMessage }) => ({
      path,
      message: issueMessage,
    }));
  } else if (error.name === 'ValidationError') {
    statusCode = 400;
    message = 'Data validation failed.';
    details = Object.values(error.errors || {}).map((item) => ({
      path: item.path,
      message: item.message,
    }));
  } else if (error.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid resource identifier.';
  } else if (error.code === 11000) {
    statusCode = 409;
    message = 'A resource with these values already exists.';
  }

  if (statusCode >= 500) {
    console.error(error);
  }

  response.status(statusCode).json({
    success: false,
    message: statusCode >= 500 && process.env.NODE_ENV === 'production'
      ? 'An unexpected error occurred.'
      : message,
    ...(details || error.details ? { details: details || error.details } : {}),
  });
}
