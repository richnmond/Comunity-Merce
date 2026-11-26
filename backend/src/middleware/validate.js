export function validate(schema, property = 'body') {
  return function validateRequest(request, _response, next) {
    const result = schema.safeParse(request[property]);

    if (!result.success) {
      const error = new Error('Request validation failed.');
      error.statusCode = 400;
      error.details = result.error.issues.map(({ path, message }) => ({ path, message }));
      return next(error);
    }

    request[property] = result.data;
    return next();
  };
}
