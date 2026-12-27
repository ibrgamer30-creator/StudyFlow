import {
  findAll,
  findById,
  createTask,
  replaceTask,
  updateTask,
  deleteTask,
} from "../models/taskModel.js";

const ALLOWED_STATUSES = new Set([
  "todo",
  "in_progress",
  "done",
  "pending",
  "completed",
]);

const ALLOWED_PRIORITIES = new Set(["low", "medium", "high"]);

function normalizePayload(body) {
  const statusMap = { pending: "todo", completed: "done" };
  return {
    ...body,
    status:
      typeof body.status === "string"
        ? (statusMap[body.status] ?? body.status)
        : body.status,
  };
}

function validatePayload(body, { partial = false } = {}) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return "Request body must be a JSON object";
  }

  const { title, status, priority, description, dueDate } = body;

  if (!partial || title !== undefined) {
    if (typeof title !== "string" || title.trim().length === 0) {
      return "Field 'title' must be a non-empty string";
    }
  }

  if (!partial || status !== undefined) {
    if (typeof status !== "string" || !ALLOWED_STATUSES.has(status)) {
      return "Field 'status' must be one of: todo, in_progress, done";
    }
  }

  if (priority !== undefined && !ALLOWED_PRIORITIES.has(priority)) {
    return "Field 'priority' must be one of: low, medium, high";
  }

  if (description !== undefined && typeof description !== "string") {
    return "Field 'description' must be a string";
  }

  if (dueDate !== undefined && typeof dueDate !== "string") {
    return "Field 'dueDate' must be a string";
  }

  if (partial && title === undefined && status === undefined) {
    return "Provide at least one field to update: title or status";
  }

  return null;
}

export function listTasks(req, res, next) {
  try {
    const { search, limit } = req.query;
    const { invalidLimit, items } = findAll({ search, limit });

    if (invalidLimit) {
      return res
        .status(400)
        .json({ error: "Query 'limit' must be a non-negative integer" });
    }

    return res.status(200).json({ data: items, count: items.length });
  } catch (err) {
    return next(err);
  }
}

export function getTask(req, res, next) {
  try {
    const task = findById(req.taskId);
    if (!task) {
      return res
        .status(404)
        .json({ error: `Task with id ${req.taskId} not found` });
    }
    return res.status(200).json({ data: task });
  } catch (err) {
    return next(err);
  }
}

export function create(req, res, next) {
  try {
    const error = validatePayload(req.body, { partial: false });
    if (error) {
      return res.status(400).json({ error });
    }

    const created = createTask(normalizePayload(req.body));
    return res.status(201).json({ data: created });
  } catch (err) {
    return next(err);
  }
}

export function replace(req, res, next) {
  try {
    const error = validatePayload(req.body, { partial: false });
    if (error) {
      return res.status(400).json({ error });
    }

    const updated = replaceTask(req.taskId, normalizePayload(req.body));
    if (!updated) {
      return res
        .status(404)
        .json({ error: `Task with id ${req.taskId} not found` });
    }
    return res.status(200).json({ data: updated });
  } catch (err) {
    return next(err);
  }
}

export function patch(req, res, next) {
  try {
    const error = validatePayload(req.body, { partial: true });
    if (error) {
      return res.status(400).json({ error });
    }

    const updated = updateTask(req.taskId, normalizePayload(req.body));
    if (!updated) {
      return res
        .status(404)
        .json({ error: `Task with id ${req.taskId} not found` });
    }
    return res.status(200).json({ data: updated });
  } catch (err) {
    return next(err);
  }
}

export function remove(req, res, next) {
  try {
    const deleted = deleteTask(req.taskId);
    if (!deleted) {
      return res
        .status(404)
        .json({ error: `Task with id ${req.taskId} not found` });
    }
    return res.status(204).send();
  } catch (err) {
    return next(err);
  }
}
