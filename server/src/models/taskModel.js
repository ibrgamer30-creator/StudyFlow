let nextId = 4;

const tasks = [
  {
    id: 1,
    title: "Draft architecture notes",
    description: "",
    priority: "medium",
    dueDate: "",
    status: "todo",
  },
  {
    id: 2,
    title: "Review API endpoints",
    description: "",
    priority: "medium",
    dueDate: "",
    status: "in_progress",
  },
  {
    id: 3,
    title: "Prepare demo checklist",
    description: "",
    priority: "medium",
    dueDate: "",
    status: "done",
  },
];

export function findAll({ search, limit } = {}) {
  let result = [...tasks];

  if (typeof search === "string" && search.trim() !== "") {
    const q = search.trim().toLowerCase();
    result = result.filter((t) => t.title.toLowerCase().includes(q));
  }

  if (limit !== undefined) {
    const parsedLimit = Number(limit);

    if (!Number.isInteger(parsedLimit) || parsedLimit < 0) {
      return { invalidLimit: true, items: [] };
    }

    result = result.slice(0, parsedLimit);
  }

  return { invalidLimit: false, items: result };
}

export function findById(id) {
  return tasks.find((t) => t.id === id) ?? null;
}

export function createTask({
  title,
  description = "",
  priority = "medium",
  dueDate = "",
  status = "todo",
}) {
  const newTask = {
    id: nextId++,
    title: title.trim(),
    description,
    priority,
    dueDate,
    status,
  };

  tasks.push(newTask);
  return newTask;
}

export function replaceTask(
  id,
  { title, description = "", priority = "medium", dueDate = "", status },
) {
  const index = tasks.findIndex((t) => t.id === id);

  if (index === -1) return null;

  tasks[index] = {
    id,
    title: title.trim(),
    description,
    priority,
    dueDate,
    status,
  };

  return tasks[index];
}

export function updateTask(id, patch) {
  const task = findById(id);

  if (!task) return null;

  if (patch.title !== undefined) {
    task.title = patch.title.trim();
  }

  if (patch.description !== undefined) {
    task.description = patch.description;
  }

  if (patch.priority !== undefined) {
    task.priority = patch.priority;
  }

  if (patch.dueDate !== undefined) {
    task.dueDate = patch.dueDate;
  }

  if (patch.status !== undefined) {
    task.status = patch.status;
  }

  return task;
}

export function deleteTask(id) {
  const index = tasks.findIndex((t) => t.id === id);

  if (index === -1) return false;

  tasks.splice(index, 1);
  return true;
}
