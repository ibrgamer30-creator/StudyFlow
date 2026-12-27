export function validateId(req, res, next) {
  const rawId = req.params.id;
  const id = Number(rawId);

  if (!Number.isInteger(id) || id <= 0 || String(id) !== rawId) {
    return res
      .status(400)
      .json({ error: "Invalid task id: must be a positive integer" });
  }

  req.taskId = id;
  return next();
}
