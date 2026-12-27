export function notFoundHandler(req, res) {
  return res
    .status(404)
    .json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
}

export function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({ error: "Invalid JSON payload" });
  }

  const status =
    Number.isInteger(err?.status) && err.status >= 400 ? err.status : 500;
  const message = status === 500 ? "Internal server error" : err.message;

  return res.status(status).json({ error: message });
}
