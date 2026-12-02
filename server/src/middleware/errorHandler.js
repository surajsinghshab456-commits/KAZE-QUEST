export function notFoundHandler(_req, res) {
  res.status(404).json({ error: "API route not found." });
}

export function errorHandler(err, _req, res, _next) {
  const status = err.statusCode || 500;
  const isProd = process.env.NODE_ENV === "production";

  if (!isProd) {
    console.error("Server error:", err);
  }

  if (err.name === "CastError") {
    return res.status(400).json({ error: "Invalid resource identifier format." });
  }

  if (err.code === 11000) {
    return res.status(409).json({ error: "Duplicate value violates unique constraint." });
  }

  res.status(status).json({
    error: isProd && status === 500 ? "Internal server error." : err.message || "Internal server error.",
  });
}
