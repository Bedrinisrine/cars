/**
 * Global error handler. All API errors respond with { "error": "Message" }.
 * Never exposes Prisma messages, stack traces, or internal details.
 */
function errorHandler(err, req, res, next) {
  let status = err.status ?? 500;
  let message = 'Something went wrong';

  // Use explicit client-safe message if set (e.g. from validation)
  if (err.clientMessage) {
    message = err.clientMessage;
    status = err.status ?? 400;
  } else if (err.code === 'P2002') {
    // Prisma unique constraint (e.g. duplicate email)
    status = 400;
    message = 'Email already registered';
  } else if (
    err.name === 'PrismaClientKnownRequestError' ||
    err.name === 'PrismaClientValidationError' ||
    (err.name && err.name.startsWith('Prisma'))
  ) {
    status = 500;
    message = 'Server configuration error';
  } else if (status < 500 && err.message) {
    message = err.message;
  }

  if (status >= 500) {
    console.error('[Error]', err.message || err);
  }

  res.status(status).json({ error: message });
}

export default errorHandler;
